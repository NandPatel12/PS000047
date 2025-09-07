/**
 * Geolocation Script for Public Feedback System
 * Handles location detection and reverse geocoding
 */

class GeolocationManager {
    constructor() {
        this.init();
    }

    init() {
        this.bindEvents();
        this.checkGeolocationSupport();
    }

    bindEvents() {
        const getLocationBtn = document.getElementById('getLocationBtn');
        if (getLocationBtn) {
            getLocationBtn.addEventListener('click', () => this.getCurrentLocation());
        }
    }

    checkGeolocationSupport() {
        const getLocationBtn = document.getElementById('getLocationBtn');
        
        if (!navigator.geolocation) {
            if (getLocationBtn) {
                getLocationBtn.disabled = true;
                getLocationBtn.innerHTML = '<i class="fas fa-times me-2"></i>Not Supported';
                getLocationBtn.title = 'Geolocation is not supported by this browser';
            }
            return false;
        }
        
        return true;
    }

    getCurrentLocation() {
        if (!this.checkGeolocationSupport()) {
            return;
        }

        const getLocationBtn = document.getElementById('getLocationBtn');
        const originalContent = getLocationBtn.innerHTML;

        // Show loading state
        getLocationBtn.disabled = true;
        getLocationBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Getting Location...';

        const options = {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 300000 // 5 minutes
        };

        navigator.geolocation.getCurrentPosition(
            (position) => this.onLocationSuccess(position),
            (error) => this.onLocationError(error),
            options
        );

        // Final safety timeout to ensure address field is never left empty
        setTimeout(() => {
            if (getLocationBtn.disabled) {
                getLocationBtn.disabled = false;
                getLocationBtn.innerHTML = originalContent;
                
                // Emergency fallback: ensure address field has SOMETHING
                const addressInput = document.getElementById('address');
                if (addressInput && !addressInput.value.trim()) {
                    addressInput.value = 'Location detection timed out - Please enter your complete address manually';
                    addressInput.placeholder = 'Enter complete address';
                    console.log('⏰ TIMEOUT FALLBACK: Address field populated with timeout message');
                }
            }
        }, 16000); // 1 second after the position timeout
    }

    onLocationSuccess(position) {
        const { latitude, longitude } = position.coords;
        
        // Store coordinates in hidden fields
        document.getElementById('latitude').value = latitude;
        document.getElementById('longitude').value = longitude;

        // Show location display with loading state
        this.displayLocation(latitude, longitude);

        // Get address from coordinates with comprehensive fallback
        this.reverseGeocode(latitude, longitude).then(() => {
            // Reset button after address is loaded
            const getLocationBtn = document.getElementById('getLocationBtn');
            getLocationBtn.disabled = false;
            getLocationBtn.innerHTML = '<i class="fas fa-check me-2"></i>Address Found';
            getLocationBtn.classList.remove('btn-outline-primary');
            getLocationBtn.classList.add('btn-success');
        }).catch((error) => {
            console.error('All geocoding attempts failed:', error);
            
            // CRITICAL FALLBACK: Ensure address field is populated even when geocoding completely fails
            const addressInput = document.getElementById('address');
            if (addressInput && !addressInput.value.trim()) {
                const basicAddress = `Location: ${latitude.toFixed(4)}, ${longitude.toFixed(4)} (Please add complete address)`;
                addressInput.value = basicAddress;
                addressInput.placeholder = 'Please complete your address details';
                
                console.log('❗ EMERGENCY FALLBACK: Address field populated with basic coordinates');
            }
            
            // Reset button even if reverse geocoding fails
            const getLocationBtn = document.getElementById('getLocationBtn');
            getLocationBtn.disabled = false;
            getLocationBtn.innerHTML = '<i class="fas fa-check me-2"></i>Location Found';
            getLocationBtn.classList.remove('btn-outline-primary');
            getLocationBtn.classList.add('btn-success');
        });
    }

    onLocationError(error) {
        console.error('Geolocation error:', error);
        
        const getLocationBtn = document.getElementById('getLocationBtn');
        getLocationBtn.disabled = false;
        getLocationBtn.innerHTML = '<i class="fas fa-crosshairs me-2"></i>Get Location';

        let errorMessage = 'Unable to get your location. ';

        switch (error.code) {
            case error.PERMISSION_DENIED:
                errorMessage += 'Please allow location access and try again.';
                break;
            case error.POSITION_UNAVAILABLE:
                errorMessage += 'Location information is unavailable.';
                break;
            case error.TIMEOUT:
                errorMessage += 'Location request timed out. Please try again.';
                break;
            default:
                errorMessage += 'An unknown error occurred.';
                break;
        }

        this.showLocationError(errorMessage);
    }

    displayLocation(latitude, longitude) {
        const locationDisplay = document.getElementById('locationDisplay');
        const locationText = document.getElementById('locationText');

        if (locationDisplay && locationText) {
            const coords = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
            locationText.innerHTML = `
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <strong>Location detected:</strong> ${coords}<br>
                        <small class="text-muted">Getting address details...</small>
                    </div>
                    <div class="spinner-border spinner-border-sm text-primary" role="status">
                        <span class="visually-hidden">Loading...</span>
                    </div>
                </div>
            `;
            
            locationDisplay.classList.remove('d-none', 'alert-danger');
            locationDisplay.classList.add('alert-info');
            
            // Add map link if available
            this.addMapLink(latitude, longitude);
        }
    }

    addMapLink(latitude, longitude) {
        const locationText = document.getElementById('locationText');
        if (locationText) {
            const mapLink = document.createElement('div');
            mapLink.className = 'mt-2';
            mapLink.innerHTML = `
                <a href="https://www.google.com/maps?q=${latitude},${longitude}" 
                   target="_blank" 
                   class="btn btn-sm btn-outline-primary">
                    <i class="fas fa-map-marked-alt me-1"></i>View on Map
                </a>
            `;
            locationText.appendChild(mapLink);
        }
    }

    async reverseGeocode(latitude, longitude) {
        console.log('🌍 Starting comprehensive reverse geocoding for:', latitude, longitude);
        
        // Multiple geocoding services for maximum reliability and detailed address capture
        const geocodingServices = [
            {
                name: 'OpenStreetMap Nominatim (Primary - High Detail)',
                url: `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1&zoom=18&accept-language=en&extratags=1&namedetails=1`,
                headers: {
                    'User-Agent': 'PublicFeedbackSystem/1.0'
                }
            },
            {
                name: 'OpenStreetMap Nominatim (Backup - Medium Detail)',
                url: `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1&zoom=16&accept-language=en`,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (compatible; AddressLookup/1.0)'
                }
            },
            {
                name: 'Nominatim Alternative Server',
                url: `https://nominatim.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1&zoom=17&accept-language=en&extratags=1`,
                headers: {
                    'User-Agent': 'PublicFeedbackSystem/1.0'
                }
            },
            {
                name: 'BigDataCloud (Enhanced)',
                url: `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en&key=`,
                headers: {
                    'Accept': 'application/json'
                }
            },
            {
                name: 'Photon Geocoder (High Precision)',
                url: `https://photon.komoot.io/reverse?lon=${longitude}&lat=${latitude}&lang=en&limit=1&distance_sort=true`,
                headers: {
                    'Accept': 'application/json'
                }
            },
            {
                name: 'MapBox Geocoding (if available)',
                url: `https://api.mapbox.com/geocoding/v5/mapbox.places/${longitude},${latitude}.json?access_token=pk.eyJ1IjoiZGVtbyIsImEiOiJjazl0dXMxdDEwMzEzM29wZjM5ZXJwNjJ5In0.demo&types=address&limit=1`,
                headers: {
                    'Accept': 'application/json'
                }
            }
        ];

        // Try each service with proper error handling
        for (let i = 0; i < geocodingServices.length; i++) {
            const service = geocodingServices[i];
            console.log(`🔄 Trying ${service.name} (${i + 1}/${geocodingServices.length})...`);
            
            try {
                const result = await this.tryGeocodingService(service, latitude, longitude);
                if (result) {
                    console.log(`✅ SUCCESS: ${service.name} provided address data`);
                    return result;
                }
            } catch (error) {
                console.warn(`❌ FAILED: ${service.name} - ${error.message}`);
                continue;
            }
        }
        
        // If all external services failed, try local fallback
        console.log('🔄 All external services failed, trying local fallback...');
        const fallbackResult = await this.tryLocalFallback(latitude, longitude);
        if (fallbackResult) {
            return fallbackResult;
        }
        
        // Final fallback - generate basic address from coordinates
        console.log('🔄 Generating basic address from coordinates...');
        return this.generateBasicAddress(latitude, longitude);
    }

    async tryGeocodingService(service, latitude, longitude) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000); // 8 second timeout
        
        try {
            const response = await fetch(service.url, {
                method: 'GET',
                headers: service.headers,
                signal: controller.signal,
                mode: 'cors'
            });
            
            clearTimeout(timeoutId);
            console.log(`📡 ${service.name} response:`, response.status, response.statusText);
            
            if (response.ok) {
                const data = await response.json();
                console.log(`📦 ${service.name} data:`, data);
                
                // Process different API response formats
                const processedData = this.processGeocodingResponse(data, service.name);
                
                if (processedData && processedData.address) {
                    // Successfully got address data
                    this.updateLocationWithAddress(processedData);
                    
                    // Update UI to success state
                    const locationDisplay = document.getElementById('locationDisplay');
                    if (locationDisplay) {
                        locationDisplay.classList.remove('alert-info', 'alert-warning');
                        locationDisplay.classList.add('alert-success');
                    }
                    
                    return processedData;
                }
            }
            
            return null;
        } catch (error) {
            clearTimeout(timeoutId);
            throw error;
        }
    }

    processGeocodingResponse(data, serviceName) {
        let processedData = {
            display_name: '',
            address: {}
        };
        
        if (serviceName.includes('Nominatim') || serviceName.includes('Photon')) {
            // Enhanced Nominatim format processing for better address details
            if (data && (data.display_name || data.address)) {
                processedData.display_name = data.display_name || '';
                
                // Enhanced address processing to capture more details
                const rawAddress = data.address || {};
                processedData.address = {
                    // House/Apartment details
                    house_number: rawAddress.house_number || rawAddress.building_number || '',
                    flat: rawAddress.flat || rawAddress.apartment || rawAddress.unit || '',
                    building: rawAddress.building || rawAddress.building_name || '',
                    
                    // Society/Complex details
                    society: rawAddress.society || rawAddress.complex || rawAddress.residential || '',
                    
                    // Street/Road details
                    road: rawAddress.road || rawAddress.street || rawAddress.way || '',
                    
                    // Neighbourhood/Area details
                    neighbourhood: rawAddress.neighbourhood || rawAddress.suburb || rawAddress.area || rawAddress.locality || '',
                    quarter: rawAddress.quarter || rawAddress.district || '',
                    suburb: rawAddress.suburb || rawAddress.sublocality || '',
                    
                    // City details
                    city: rawAddress.city || rawAddress.town || rawAddress.village || rawAddress.municipality || '',
                    
                    // Administrative details
                    state: rawAddress.state || rawAddress.province || rawAddress['ISO3166-2-lvl4'] || '',
                    postcode: rawAddress.postcode || rawAddress.postal_code || '',
                    country: rawAddress.country || rawAddress.country_name || ''
                };
                
                return processedData;
            }
        } else if (serviceName.includes('BigDataCloud')) {
            // Enhanced BigDataCloud format conversion
            if (data && (data.locality || data.city)) {
                processedData.display_name = data.locality || data.city || '';
                processedData.address = {
                    // Enhanced mapping for BigDataCloud
                    house_number: data.streetNumber || data.buildingNumber || '',
                    road: data.streetName || data.road || '',
                    neighbourhood: data.neighbourhood || data.localityInfo?.administrative?.[3]?.name || '',
                    suburb: data.district || data.localityInfo?.administrative?.[2]?.name || '',
                    city: data.city || data.locality || data.localityInfo?.administrative?.[1]?.name || '',
                    state: data.principalSubdivision || data.localityInfo?.administrative?.[0]?.name || '',
                    postcode: data.postcode || '',
                    country: data.countryName || data.country || ''
                };
                return processedData;
            }
        } else if (serviceName.includes('MapBox')) {
            // MapBox Geocoding API format
            if (data && data.features && data.features.length > 0) {
                const feature = data.features[0];
                const properties = feature.properties || {};
                const context = feature.context || [];
                
                processedData.display_name = feature.place_name || '';
                processedData.address = {
                    house_number: properties.address || '',
                    road: properties.text || '',
                    neighbourhood: context.find(c => c.id?.includes('neighborhood'))?.text || '',
                    suburb: context.find(c => c.id?.includes('locality'))?.text || '',
                    city: context.find(c => c.id?.includes('place'))?.text || '',
                    state: context.find(c => c.id?.includes('region'))?.text || '',
                    postcode: context.find(c => c.id?.includes('postcode'))?.text || '',
                    country: context.find(c => c.id?.includes('country'))?.text || ''
                };
                return processedData;
            }
        }
        
        return null;
    }

    async tryLocalFallback(latitude, longitude) {
        // Generate a basic address from coordinate ranges
        console.log('🔄 Attempting local coordinate-based address generation...');
        
        const basicAddress = this.generateBasicAddress(latitude, longitude);
        if (basicAddress) {
            this.updateLocationWithAddress(basicAddress);
            
            const locationDisplay = document.getElementById('locationDisplay');
            if (locationDisplay) {
                locationDisplay.classList.remove('alert-info', 'alert-warning');
                locationDisplay.classList.add('alert-info');
            }
            
            return basicAddress;
        }
        
        return null;
    }

    generateBasicAddress(latitude, longitude) {
        console.log('🔄 Generating basic address from coordinates...');
        
        const locationHint = this.getLocationHint(latitude, longitude);
        let basicAddress = {
            display_name: '',
            address: {}
        };
        
        if (locationHint) {
            if (locationHint.includes('India')) {
                basicAddress.display_name = `Location in India (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`;
                basicAddress.address = {
                    country: 'India',
                    state: 'Please specify state',
                    city: 'Please specify city',
                    suburb: 'Please specify area'
                };
            } else if (locationHint.includes('United States')) {
                basicAddress.display_name = `Location in United States (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`;
                basicAddress.address = {
                    country: 'United States',
                    state: 'Please specify state',
                    city: 'Please specify city'
                };
            } else {
                basicAddress.display_name = `${locationHint} (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`;
                basicAddress.address = {
                    country: 'Please specify country',
                    state: 'Please specify state/province',
                    city: 'Please specify city'
                };
            }
        } else {
            basicAddress.display_name = `Location at ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
            basicAddress.address = {
                country: 'Please specify country',
                state: 'Please specify state/province',
                city: 'Please specify city'
            };
        }
        
        // DON'T call updateLocationWithAddress here as it will be called by the caller
        
        const locationDisplay = document.getElementById('locationDisplay');
        if (locationDisplay) {
            locationDisplay.classList.remove('alert-info', 'alert-warning');
            locationDisplay.classList.add('alert-warning');
        }
        
        return basicAddress;
    }

    handleGeocodingFailure(latitude, longitude) {
        const locationDisplay = document.getElementById('locationDisplay');
        const locationText = document.getElementById('locationText');
        const addressInput = document.getElementById('address');
        
        // ALWAYS ensure address field is populated, even in failure scenarios
        if (addressInput && !addressInput.value.trim()) {
            const locationHint = this.getLocationHint(latitude, longitude);
            let autoAddress = '';
            
            if (locationHint) {
                if (locationHint.includes('India')) {
                    autoAddress = `[Flat/House No] [Society/Building Name], [Area/Sector], ${locationHint} (${latitude.toFixed(4)}, ${longitude.toFixed(4)}) - Please complete house number, society name, area, city, state, PIN`;
                } else if (locationHint.includes('United States')) {
                    autoAddress = `[House Number] [Street Name], ${locationHint} (${latitude.toFixed(4)}, ${longitude.toFixed(4)}) - Please complete street address, city, state, ZIP`;
                } else {
                    autoAddress = `[House/Flat Number] [Building/Society], ${locationHint} (${latitude.toFixed(4)}, ${longitude.toFixed(4)}) - Please complete address details`;
                }
            } else {
                autoAddress = `[House/Flat Number] [Building/Society Name], Location: ${latitude.toFixed(4)}, ${longitude.toFixed(4)} - Please complete address`;
            }
            
            addressInput.value = autoAddress;
            addressInput.classList.add('is-valid');
            setTimeout(() => {
                addressInput.classList.remove('is-valid');
            }, 3000);
            
            // Add helpful placeholder with structure guidance
            addressInput.placeholder = 'Complete format: Flat/House No, Building/Society, Street, Area, City, State, Postal Code';
            
            console.log('✅ Address field auto-populated in failure scenario with structure guidance:', autoAddress);
        }
        
        if (locationDisplay && locationText) {
            const coords = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
            
            // Provide helpful guidance based on coordinate ranges
            let locationHint = this.getLocationHint(latitude, longitude);
            
            // Show helpful message with coordinates and manual input option
            locationText.innerHTML = `
                <div class="row g-2">
                    <div class="col-md-8">
                        <strong>📍 Location detected:</strong> ${coords}<br>
                        <small class="text-success">
                            <i class="fas fa-check-circle me-1"></i>
                            Address automatically populated - you can edit below
                        </small><br>
                        ${locationHint ? `<small class="text-info"><i class="fas fa-map-pin me-1"></i>${locationHint}</small><br>` : ''}
                        <small class="text-muted">
                            <strong>Please verify and complete the address details in the form below</strong>
                        </small>
                    </div>
                    <div class="col-md-4 text-end">
                        <div class="btn-group-vertical" role="group">
                            <button class="btn btn-sm btn-outline-secondary" onclick="geolocationManager.retryAddressLookup()" title="Retry address lookup">
                                <i class="fas fa-redo me-1"></i>Retry
                            </button>
                            <a href="https://www.google.com/maps?q=${latitude},${longitude}" 
                               target="_blank" 
                               class="btn btn-sm btn-outline-primary" 
                               title="View location on Google Maps">
                                <i class="fas fa-map-marked-alt me-1"></i>Map
                            </a>
                        </div>
                    </div>
                </div>
            `;
            
            locationDisplay.classList.remove('alert-info', 'alert-danger');
            locationDisplay.classList.add('alert-success');
        }
        
        // Focus on address input for manual entry
        if (addressInput) {
            // Add some smart suggestions based on coordinates
            const suggestions = this.getAddressSuggestions(latitude, longitude);
            
            setTimeout(() => {
                addressInput.focus();
                addressInput.placeholder = suggestions.placeholder;
            }, 500);
            
            // Add helpful text below the input
            const helpText = addressInput.parentNode.querySelector('.form-text');
            if (helpText) {
                helpText.innerHTML = `
                    <i class="fas fa-info-circle me-1 text-warning"></i>
                    <strong>Address lookup failed.</strong> ${suggestions.helpText}
                `;
            }
        }
    }

    getLocationHint(latitude, longitude) {
        // Provide general location hints based on coordinate ranges
        // This is a simple implementation - you can expand this with more specific regions
        
        if (latitude >= 8 && latitude <= 37 && longitude >= 68 && longitude <= 97) {
            return "Location appears to be in India";
        } else if (latitude >= 25 && latitude <= 49 && longitude >= -125 && longitude <= -66) {
            return "Location appears to be in United States";
        } else if (latitude >= 49 && latitude <= 60 && longitude >= -141 && longitude <= -52) {
            return "Location appears to be in Canada";
        } else if (latitude >= 36 && latitude <= 71 && longitude >= -9 && longitude <= 40) {
            return "Location appears to be in Europe";
        } else if (latitude >= -44 && latitude <= -10 && longitude >= 113 && longitude <= 154) {
            return "Location appears to be in Australia";
        }
        
        return null; // No specific hint available
    }

    getAddressSuggestions(latitude, longitude) {
        const locationHint = this.getLocationHint(latitude, longitude);
        
        if (locationHint && locationHint.includes('India')) {
            return {
                placeholder: 'Enter: House No, Society/Building, Area, City, State, PIN (e.g., 123 ABC Apartments, Sector 15, Mumbai, Maharashtra, 400001)',
                helpText: 'Please include: House number, Society/Building name, Area/Sector, City, State, and PIN code'
            };
        } else if (locationHint && locationHint.includes('United States')) {
            return {
                placeholder: 'Enter: Street Address, City, State, ZIP (e.g., 123 Main St, Anytown, CA 12345)',
                helpText: 'Please include: Street address, City, State, and ZIP code'
            };
        } else {
            return {
                placeholder: 'Enter complete address: House/Building, Street, Area, City, State/Province, Postal Code, Country',
                helpText: 'Please include: House number, Street, Area, City, State/Province, Postal Code, and Country'
            };
        }
    }

    retryAddressLookup() {
        const latitude = document.getElementById('latitude').value;
        const longitude = document.getElementById('longitude').value;
        
        if (latitude && longitude) {
            console.log('🔄 Retrying address lookup...');
            
            // Show loading state
            const locationText = document.getElementById('locationText');
            if (locationText) {
                locationText.innerHTML = `
                    <div class="d-flex justify-content-center align-items-center">
                        <div class="spinner-border spinner-border-sm text-primary me-2" role="status">
                            <span class="visually-hidden">Loading...</span>
                        </div>
                        <span>Retrying address lookup...</span>
                    </div>
                `;
            }
            
            // Retry the geocoding
            this.reverseGeocode(parseFloat(latitude), parseFloat(longitude))
                .catch(error => {
                    console.error('Retry failed:', error);
                    // Show the failure state again
                    this.handleGeocodingFailure(parseFloat(latitude), parseFloat(longitude));
                });
        }
    }

    updateLocationWithAddress(geocodeData) {
        const addressInput = document.getElementById('address');
        const locationText = document.getElementById('locationText');
        const detailedAddressDiv = document.getElementById('detailedAddress');

        console.log('Processing geocode data:', geocodeData);

        if (geocodeData && (geocodeData.display_name || geocodeData.address)) {
            // Format the address properly
            const formattedAddress = this.formatAddress(geocodeData);
            
            console.log('Formatted address:', formattedAddress);
            
            // ALWAYS auto-fill the address field if it's empty, even with basic coordinate info
            if (addressInput && !addressInput.value.trim()) {
                // Use formatted address if available, otherwise use display_name, otherwise use coordinates
                const finalAddress = formattedAddress || geocodeData.display_name || `${document.getElementById('latitude').value}, ${document.getElementById('longitude').value}`;
                
                addressInput.value = finalAddress;
                
                // Add visual feedback
                addressInput.classList.add('is-valid');
                setTimeout(() => {
                    addressInput.classList.remove('is-valid');
                }, 3000);
                
                // Enhanced placeholder based on detected address components
                const hasHouseNumber = geocodeData.address?.house_number;
                const hasBuilding = geocodeData.address?.building || geocodeData.address?.society;
                const hasFlat = geocodeData.address?.flat;
                
                if (!hasHouseNumber && !hasBuilding && !hasFlat) {
                    addressInput.placeholder = 'Address detected - please add house number, building/society name if missing';
                } else if (!hasHouseNumber) {
                    addressInput.placeholder = 'Address detected - please verify house number if needed';
                } else if (!hasBuilding) {
                    addressInput.placeholder = 'Address detected - please add building/society name if missing';
                } else {
                    addressInput.placeholder = 'Address auto-detected - you can edit if needed';
                }
                
                console.log('✅ Address field automatically populated with:', finalAddress);
                
                // Log missing components for debugging
                const missingComponents = [];
                if (!hasHouseNumber) missingComponents.push('house number');
                if (!hasBuilding) missingComponents.push('building/society');
                if (!hasFlat && geocodeData.address) missingComponents.push('flat number (if applicable)');
                
                if (missingComponents.length > 0) {
                    console.log('⚠️ Missing address components:', missingComponents.join(', '));
                }
            }

            // Show detailed address breakdown if we have detailed data
            if (detailedAddressDiv && geocodeData.address) {
                const addressDetails = this.buildAddressDetails(geocodeData.address);
                
                if (addressDetails && addressDetails.trim() !== '<div class="row g-2"></div>') {
                    detailedAddressDiv.innerHTML = `
                        <div class="address-details">
                            <h6 class="text-success mb-2">
                                <i class="fas fa-check-circle me-2"></i>Address Successfully Detected
                            </h6>
                            ${addressDetails}
                            <div class="mt-2">
                                <small class="text-muted">
                                    <strong>Complete Address:</strong> ${formattedAddress || geocodeData.display_name}
                                </small>
                            </div>
                            <div class="mt-2">
                                <small class="text-info">
                                    <i class="fas fa-edit me-1"></i>
                                    You can edit the address field above if any details are incorrect
                                </small>
                            </div>
                        </div>
                    `;
                    detailedAddressDiv.classList.remove('d-none');
                }
            }

            // Update location display with success message
            if (locationText) {
                const displayAddress = formattedAddress || geocodeData.display_name || 'Address detected';
                locationText.innerHTML = `
                    <div class="d-flex justify-content-between align-items-start">
                        <div>
                            <strong class="text-success">
                                <i class="fas fa-check-circle me-2"></i>Address Found!
                            </strong><br>
                            <small class="text-muted">${displayAddress}</small>
                        </div>
                        <div class="text-end">
                            <button class="btn btn-sm btn-outline-primary" onclick="geolocationManager.editAddress()" title="Edit address">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-secondary ms-1" onclick="geolocationManager.showOnMap()" title="View on map">
                                <i class="fas fa-map-marked-alt"></i>
                            </button>
                        </div>
                    </div>
                `;
            }
        } else {
            console.warn('No meaningful geocoding data received:', geocodeData);
            // CRITICAL: Ensure address field is NEVER left empty - populate with coordinates
            const latitude = document.getElementById('latitude').value;
            const longitude = document.getElementById('longitude').value;
            const addressInput = document.getElementById('address');
            
            if (latitude && longitude && addressInput && !addressInput.value.trim()) {
                // Generate a basic coordinate-based address as absolute fallback
                const coordsAddress = `Location: ${parseFloat(latitude).toFixed(4)}, ${parseFloat(longitude).toFixed(4)}`;
                addressInput.value = coordsAddress;
                
                console.log('⚠️ FALLBACK: Address field populated with coordinates:', coordsAddress);
                
                // Add visual feedback
                addressInput.classList.add('is-valid');
                setTimeout(() => {
                    addressInput.classList.remove('is-valid');
                }, 3000);
                
                // Update placeholder
                addressInput.placeholder = 'Basic location detected - please add more details';
            }
            
            // Handle the case where geocoding returned empty or invalid data
            if (latitude && longitude) {
                this.handleGeocodingFailure(parseFloat(latitude), parseFloat(longitude));
            }
        }
    }

    formatAddress(geocodeData) {
        const address = geocodeData.address || {};
        const parts = [];

        // Enhanced address formatting with more detailed components
        
        // 1. Flat/Apartment Number + House Number combination
        let houseDetails = [];
        if (address.flat) {
            houseDetails.push(`Flat ${address.flat}`);
        }
        if (address.house_number) {
            houseDetails.push(address.house_number);
        }
        if (houseDetails.length > 0) {
            parts.push(houseDetails.join(', '));
        }

        // 2. Building/Society Name
        if (address.building) {
            parts.push(address.building);
        } else if (address.society) {
            parts.push(address.society);
        }

        // 3. Street/Road Name
        if (address.road) {
            parts.push(address.road);
        }

        // 4. Area/Neighbourhood Details
        let areaDetails = [];
        if (address.neighbourhood && !parts.some(part => part.includes(address.neighbourhood))) {
            areaDetails.push(address.neighbourhood);
        }
        if (address.suburb && !parts.some(part => part.includes(address.suburb)) && address.suburb !== address.neighbourhood) {
            areaDetails.push(address.suburb);
        }
        if (address.quarter && !areaDetails.includes(address.quarter) && address.quarter !== address.neighbourhood) {
            areaDetails.push(address.quarter);
        }
        if (areaDetails.length > 0) {
            parts.push(areaDetails.join(', '));
        }

        // 5. City/Town/Village
        if (address.city) {
            parts.push(address.city);
        } else if (address.town) {
            parts.push(address.town);
        } else if (address.village) {
            parts.push(address.village);
        } else if (address.municipality) {
            parts.push(address.municipality);
        }

        // 6. State/Province
        if (address.state) {
            parts.push(address.state);
        } else if (address.province) {
            parts.push(address.province);
        }

        // 7. Postal code
        if (address.postcode) {
            parts.push(address.postcode);
        }

        // 8. Country
        if (address.country) {
            parts.push(address.country);
        }

        // Build the formatted address
        const formattedFromComponents = parts.filter(part => part.trim() !== '').join(', ');
        
        // If we have a good formatted address, use it
        if (formattedFromComponents && formattedFromComponents.trim() !== '') {
            console.log('📍 Formatted address with house/society details:', formattedFromComponents);
            return formattedFromComponents;
        }
        
        // If components didn't work but we have display_name, use that
        if (geocodeData.display_name && geocodeData.display_name.trim() !== '') {
            console.log('📍 Using display_name as fallback:', geocodeData.display_name);
            return geocodeData.display_name;
        }
        
        // Final fallback - return empty string and let caller handle it
        console.log('⚠️ No usable address data found');
        return '';
    }

    buildAddressDetails(address) {
        let details = '<div class="row g-2">';
        
        // Flat/Apartment Number
        if (address.flat) {
            details += '<div class="col-md-6">';
            details += '<div class="detail-item">';
            details += '<i class="fas fa-door-open text-primary me-2"></i>';
            details += '<strong>Flat/Apartment:</strong> ';
            details += address.flat;
            details += '</div></div>';
        }
        
        // House Number
        if (address.house_number) {
            details += '<div class="col-md-6">';
            details += '<div class="detail-item">';
            details += '<i class="fas fa-home text-primary me-2"></i>';
            details += '<strong>House Number:</strong> ';
            details += address.house_number;
            details += '</div></div>';
        }
        
        // Building/Society Name
        if (address.building || address.society) {
            details += '<div class="col-md-6">';
            details += '<div class="detail-item">';
            details += '<i class="fas fa-building text-primary me-2"></i>';
            details += '<strong>Building/Society:</strong> ';
            details += address.building || address.society;
            details += '</div></div>';
        }

        // Street/Road
        if (address.road) {
            details += '<div class="col-md-6">';
            details += '<div class="detail-item">';
            details += '<i class="fas fa-road text-primary me-2"></i>';
            details += '<strong>Street:</strong> ';
            details += address.road;
            details += '</div></div>';
        }

        // Neighbourhood/Area
        if (address.neighbourhood) {
            details += '<div class="col-md-6">';
            details += '<div class="detail-item">';
            details += '<i class="fas fa-map text-primary me-2"></i>';
            details += '<strong>Area:</strong> ';
            details += address.neighbourhood;
            details += '</div></div>';
        }

        // Suburb/Quarter
        if (address.suburb || address.quarter) {
            details += '<div class="col-md-6">';
            details += '<div class="detail-item">';
            details += '<i class="fas fa-map-pin text-primary me-2"></i>';
            details += '<strong>Locality:</strong> ';
            details += address.suburb || address.quarter;
            details += '</div></div>';
        }

        // City
        if (address.city || address.town || address.village) {
            details += '<div class="col-md-6">';
            details += '<div class="detail-item">';
            details += '<i class="fas fa-city text-primary me-2"></i>';
            details += '<strong>City:</strong> ';
            details += address.city || address.town || address.village;
            details += '</div></div>';
        }

        // State
        if (address.state || address.province) {
            details += '<div class="col-md-6">';
            details += '<div class="detail-item">';
            details += '<i class="fas fa-flag text-primary me-2"></i>';
            details += '<strong>State:</strong> ';
            details += address.state || address.province;
            details += '</div></div>';
        }

        // Postal Code
        if (address.postcode) {
            details += '<div class="col-md-6">';
            details += '<div class="detail-item">';
            details += '<i class="fas fa-envelope text-primary me-2"></i>';
            details += '<strong>Postal Code:</strong> ';
            details += address.postcode;
            details += '</div></div>';
        }

        // Country
        if (address.country) {
            details += '<div class="col-md-6">';
            details += '<div class="detail-item">';
            details += '<i class="fas fa-globe text-primary me-2"></i>';
            details += '<strong>Country:</strong> ';
            details += address.country;
            details += '</div></div>';
        }

        details += '</div>';
        return details;
    }

    editAddress() {
        const addressInput = document.getElementById('address');
        const detailedAddressDiv = document.getElementById('detailedAddress');
        
        if (addressInput) {
            addressInput.focus();
            addressInput.select();
        }
        
        if (detailedAddressDiv) {
            detailedAddressDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    showOnMap() {
        const latitude = document.getElementById('latitude').value;
        const longitude = document.getElementById('longitude').value;
        
        if (latitude && longitude) {
            const mapUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;
            window.open(mapUrl, '_blank');
        } else {
            alert('No location coordinates available');
        }
    }

    showLocationError(message) {
        const locationDisplay = document.getElementById('locationDisplay');
        const locationText = document.getElementById('locationText');

        if (locationDisplay && locationText) {
            locationText.innerHTML = `
                <i class="fas fa-exclamation-triangle me-2"></i>
                ${message}
            `;
            
            locationDisplay.classList.remove('d-none', 'alert-success');
            locationDisplay.classList.add('alert-warning');
        }
    }

    getAccuracyText() {
        // This would need to be set during location success
        // For now, return a general message
        return '50 meters';
    }

    // Utility method to calculate distance between two points
    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Radius of the Earth in kilometers
        const dLat = this.toRadians(lat2 - lat1);
        const dLon = this.toRadians(lon2 - lon1);
        const a = 
            Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) * 
            Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c; // Distance in kilometers
    }

    toRadians(degrees) {
        return degrees * (Math.PI/180);
    }

    // Method to validate if coordinates are within service area
    isWithinServiceArea(latitude, longitude) {
        // Define your service area bounds here
        const serviceBounds = {
            north: 90,    // Northern boundary
            south: -90,   // Southern boundary  
            east: 180,    // Eastern boundary
            west: -180    // Western boundary
        };

        return (
            latitude >= serviceBounds.south &&
            latitude <= serviceBounds.north &&
            longitude >= serviceBounds.west &&
            longitude <= serviceBounds.east
        );
    }

    // Clear location data
    clearLocation() {
        document.getElementById('latitude').value = '';
        document.getElementById('longitude').value = '';
        
        const locationDisplay = document.getElementById('locationDisplay');
        if (locationDisplay) {
            locationDisplay.classList.add('d-none');
        }

        const detailedAddressDiv = document.getElementById('detailedAddress');
        if (detailedAddressDiv) {
            detailedAddressDiv.classList.add('d-none');
            detailedAddressDiv.innerHTML = '';
        }

        const getLocationBtn = document.getElementById('getLocationBtn');
        if (getLocationBtn) {
            getLocationBtn.disabled = false;
            getLocationBtn.innerHTML = '<i class="fas fa-crosshairs me-2"></i>Get Location';
            getLocationBtn.classList.remove('btn-success');
            getLocationBtn.classList.add('btn-outline-primary');
        }

        const addressInput = document.getElementById('address');
        if (addressInput) {
            addressInput.classList.remove('is-valid');
            addressInput.value = '';
        }
    }
}

// Initialize geolocation manager when DOM is loaded
let geolocationManager;
document.addEventListener('DOMContentLoaded', function() {
    geolocationManager = new GeolocationManager();
});

// Export for testing purposes
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GeolocationManager;
}