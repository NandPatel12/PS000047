/**
 * Interactive Mapping System with Geospatial Analysis
 * Uses Leaflet.js for mapping and clustering functionality
 */

class InteractiveMapManager {
    constructor() {
        this.map = null;
        this.markers = [];
        this.clusterGroup = null;
        this.heatmapLayer = null;
        this.reportData = [];
        this.currentView = 'markers'; // markers, cluster, heatmap
        this.init();
    }

    async init() {
        // Initialize the map when DOM is ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initializeMap());
        } else {
            this.initializeMap();
        }
    }

    initializeMap() {
        const mapContainer = document.getElementById('interactiveMap');
        if (!mapContainer) {
            console.log('Map container not found - map initialization skipped');
            return;
        }

        // Initialize Leaflet map with default center (can be changed based on data)
        this.map = L.map('interactiveMap').setView([28.6139, 77.2090], 10); // Default: Delhi, India

        // Add multiple tile layers for user choice
        const tileLayers = {
            'OpenStreetMap': L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                maxZoom: 19,
                attribution: '© OpenStreetMap contributors'
            }),
            'Satellite': L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
                maxZoom: 17,
                attribution: '© OpenTopoMap contributors'
            }),
            'Dark Mode': L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
                maxZoom: 19,
                attribution: '© CartoDB contributors'
            })
        };

        // Set default layer
        tileLayers['OpenStreetMap'].addTo(this.map);

        // Add layer control
        L.control.layers(tileLayers).addTo(this.map);

        // Initialize marker cluster group
        this.clusterGroup = L.markerClusterGroup({
            iconCreateFunction: (cluster) => {
                const count = cluster.getChildCount();
                let c = ' marker-cluster-';
                if (count < 10) {
                    c += 'small';
                } else if (count < 100) {
                    c += 'medium';
                } else {
                    c += 'large';
                }
                
                return new L.DivIcon({
                    html: '<div><span>' + count + '</span></div>',
                    className: 'marker-cluster' + c,
                    iconSize: new L.Point(40, 40)
                });
            }
        });

        // Add custom controls
        this.addCustomControls();

        // Load initial data
        this.loadReportData();

        console.log('✅ Interactive map initialized successfully');
    }

    addCustomControls() {
        // Add map view control
        const mapViewControl = L.control({ position: 'topright' });
        mapViewControl.onAdd = () => {
            const div = L.DomUtil.create('div', 'map-view-control');
            div.innerHTML = `
                <div class="btn-group-vertical" role="group">
                    <button type="button" class="btn btn-sm btn-primary" id="markersView" title="Individual Markers">
                        <i class="fas fa-map-marker-alt"></i>
                    </button>
                    <button type="button" class="btn btn-sm btn-outline-primary" id="clusterView" title="Clustered View">
                        <i class="fas fa-layer-group"></i>
                    </button>
                    <button type="button" class="btn btn-sm btn-outline-primary" id="heatmapView" title="Heatmap View">
                        <i class="fas fa-fire"></i>
                    </button>
                </div>
            `;
            
            // Prevent map interaction when clicking buttons
            L.DomEvent.disableClickPropagation(div);
            
            return div;
        };
        mapViewControl.addTo(this.map);

        // Add analysis control
        const analysisControl = L.control({ position: 'topleft' });
        analysisControl.onAdd = () => {
            const div = L.DomUtil.create('div', 'analysis-control');
            div.innerHTML = `
                <div class="dropdown">
                    <button class="btn btn-sm btn-success dropdown-toggle" type="button" id="analysisDropdown" data-bs-toggle="dropdown">
                        <i class="fas fa-chart-line me-1"></i>Analysis
                    </button>
                    <ul class="dropdown-menu" aria-labelledby="analysisDropdown">
                        <li><a class="dropdown-item" href="#" onclick="mapManager.showDensityAnalysis()">
                            <i class="fas fa-chart-area me-2"></i>Density Analysis
                        </a></li>
                        <li><a class="dropdown-item" href="#" onclick="mapManager.showDistanceAnalysis()">
                            <i class="fas fa-ruler me-2"></i>Distance Analysis
                        </a></li>
                        <li><a class="dropdown-item" href="#" onclick="mapManager.showTrendAnalysis()">
                            <i class="fas fa-trending-up me-2"></i>Trend Analysis
                        </a></li>
                        <li><hr class="dropdown-divider"></li>
                        <li><a class="dropdown-item" href="#" onclick="mapManager.exportMapData()">
                            <i class="fas fa-download me-2"></i>Export Data
                        </a></li>
                    </ul>
                </div>
            `;
            
            L.DomEvent.disableClickPropagation(div);
            return div;
        };
        analysisControl.addTo(this.map);

        // Bind control events
        setTimeout(() => {
            const markersBtn = document.getElementById('markersView');
            const clusterBtn = document.getElementById('clusterView');
            const heatmapBtn = document.getElementById('heatmapView');

            if (markersBtn) markersBtn.addEventListener('click', () => this.switchView('markers'));
            if (clusterBtn) clusterBtn.addEventListener('click', () => this.switchView('cluster'));
            if (heatmapBtn) heatmapBtn.addEventListener('click', () => this.switchView('heatmap'));
        }, 100);
    }

    async loadReportData() {
        try {
            // Fetch report data from the backend
            const response = await fetch('../admin/get_reports.php', {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });

            if (response.ok) {
                const data = await response.json();
                if (data.success && data.reports) {
                    this.reportData = data.reports.filter(report => 
                        report.latitude && report.longitude && 
                        !isNaN(parseFloat(report.latitude)) && 
                        !isNaN(parseFloat(report.longitude))
                    );
                    
                    console.log(`✅ Loaded ${this.reportData.length} reports with valid coordinates`);
                    this.updateMapWithData();
                    this.centerMapOnData();
                } else {
                    console.warn('No valid report data received');
                    this.loadSampleData();
                }
            } else {
                console.warn('Failed to fetch report data, loading sample data');
                this.loadSampleData();
            }
        } catch (error) {
            console.error('Error loading report data:', error);
            this.loadSampleData();
        }
    }

    loadSampleData() {
        // Generate sample data for demonstration
        this.reportData = [
            {
                id: 'REP20250101001',
                latitude: 28.6139,
                longitude: 77.2090,
                issue_type: 'power_outage',
                priority: 'high',
                status: 'reported',
                description: 'Power outage in sector 15',
                created_at: '2025-01-01 10:00:00',
                address: 'Sector 15, New Delhi'
            },
            {
                id: 'REP20250101002',
                latitude: 28.6304,
                longitude: 77.2177,
                issue_type: 'broken_pole',
                priority: 'urgent',
                status: 'in_progress',
                description: 'Broken electricity pole blocking road',
                created_at: '2025-01-01 11:30:00',
                address: 'Connaught Place, New Delhi'
            },
            {
                id: 'REP20250101003',
                latitude: 28.5965,
                longitude: 77.2006,
                issue_type: 'safety_concern',
                priority: 'medium',
                status: 'resolved',
                description: 'Exposed wires near school',
                created_at: '2025-01-01 09:15:00',
                address: 'Lajpat Nagar, New Delhi'
            }
        ];
        
        console.log('📍 Loaded sample data for map demonstration');
        this.updateMapWithData();
        this.centerMapOnData();
    }

    updateMapWithData() {
        // Clear existing markers
        this.clearMarkers();

        // Create markers for each report
        this.reportData.forEach(report => {
            const marker = this.createReportMarker(report);
            this.markers.push(marker);
        });

        // Apply current view
        this.switchView(this.currentView);
    }

    createReportMarker(report) {
        const lat = parseFloat(report.latitude);
        const lng = parseFloat(report.longitude);

        // Create custom icon based on issue type and priority
        const icon = this.getMarkerIcon(report.issue_type, report.priority, report.status);
        
        const marker = L.marker([lat, lng], { icon })
            .bindPopup(this.createPopupContent(report));

        // Add report data to marker for analysis
        marker.reportData = report;

        return marker;
    }

    getMarkerIcon(issueType, priority, status) {
        // Color based on priority
        let color = '#3d5a80'; // Default blue
        switch (priority) {
            case 'urgent': color = '#dc3545'; break;
            case 'high': color = '#ee6c4d'; break;
            case 'medium': color = '#ffc107'; break;
            case 'low': color = '#98c1d9'; break;
        }

        // Icon based on issue type
        let iconClass = 'fas fa-bolt';
        switch (issueType) {
            case 'power_outage': iconClass = 'fas fa-power-off'; break;
            case 'broken_pole': iconClass = 'fas fa-exclamation-triangle'; break;
            case 'damaged_wire': iconClass = 'fas fa-bolt'; break;
            case 'safety_concern': iconClass = 'fas fa-shield-alt'; break;
            case 'billing_issue': iconClass = 'fas fa-receipt'; break;
            case 'service_improvement': iconClass = 'fas fa-lightbulb'; break;
        }

        // Opacity based on status
        let opacity = status === 'resolved' || status === 'closed' ? 0.6 : 1.0;

        return L.divIcon({
            className: 'custom-marker',
            html: `<div style="background-color: ${color}; opacity: ${opacity}; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.3);">
                     <i class="${iconClass}" style="color: white; font-size: 14px;"></i>
                   </div>`,
            iconSize: [30, 30],
            iconAnchor: [15, 15],
            popupAnchor: [0, -15]
        });
    }

    createPopupContent(report) {
        const statusBadge = this.getStatusBadge(report.status);
        const priorityBadge = this.getPriorityBadge(report.priority);
        
        return `
            <div class="report-popup">
                <h6 class="mb-2">
                    <i class="fas fa-file-alt me-2"></i>
                    ${report.reference_id || report.id}
                </h6>
                <div class="mb-2">
                    ${statusBadge} ${priorityBadge}
                </div>
                <p class="mb-2"><strong>Issue:</strong> ${this.formatIssueType(report.issue_type)}</p>
                <p class="mb-2"><strong>Description:</strong> ${report.description}</p>
                <p class="mb-2"><strong>Location:</strong> ${report.address}</p>
                <p class="mb-1"><strong>Reported:</strong> ${new Date(report.created_at).toLocaleDateString()}</p>
                <div class="mt-2">
                    <button class="btn btn-sm btn-primary me-1" onclick="mapManager.showReportDetails('${report.reference_id || report.id}')">
                        <i class="fas fa-eye me-1"></i>Details
                    </button>
                    <button class="btn btn-sm btn-outline-secondary" onclick="mapManager.centerOnReport('${report.reference_id || report.id}')">
                        <i class="fas fa-crosshairs me-1"></i>Center
                    </button>
                </div>
            </div>
        `;
    }

    getStatusBadge(status) {
        const badges = {
            'reported': '<span class="badge bg-primary">Reported</span>',
            'in_progress': '<span class="badge bg-warning">In Progress</span>',
            'resolved': '<span class="badge bg-success">Resolved</span>',
            'closed': '<span class="badge bg-secondary">Closed</span>'
        };
        return badges[status] || '<span class="badge bg-secondary">Unknown</span>';
    }

    getPriorityBadge(priority) {
        const badges = {
            'urgent': '<span class="badge bg-danger">Urgent</span>',
            'high': '<span class="badge bg-warning">High</span>',
            'medium': '<span class="badge bg-info">Medium</span>',
            'low': '<span class="badge bg-light text-dark">Low</span>'
        };
        return badges[priority] || '<span class="badge bg-secondary">Unknown</span>';
    }

    formatIssueType(issueType) {
        const types = {
            'power_outage': 'Power Outage',
            'broken_pole': 'Broken Pole',
            'damaged_wire': 'Damaged Wire',
            'safety_concern': 'Safety Concern',
            'billing_issue': 'Billing Issue',
            'service_improvement': 'Service Improvement',
            'other': 'Other'
        };
        return types[issueType] || issueType;
    }

    switchView(viewType) {
        this.currentView = viewType;
        
        // Update button states
        const buttons = ['markersView', 'clusterView', 'heatmapView'];
        buttons.forEach(btnId => {
            const btn = document.getElementById(btnId);
            if (btn) {
                btn.className = 'btn btn-sm btn-outline-primary';
            }
        });

        // Clear existing layers
        this.clearMapLayers();

        switch (viewType) {
            case 'markers':
                this.showIndividualMarkers();
                if (document.getElementById('markersView')) {
                    document.getElementById('markersView').className = 'btn btn-sm btn-primary';
                }
                break;
            case 'cluster':
                this.showClusteredMarkers();
                if (document.getElementById('clusterView')) {
                    document.getElementById('clusterView').className = 'btn btn-sm btn-primary';
                }
                break;
            case 'heatmap':
                this.showHeatmap();
                if (document.getElementById('heatmapView')) {
                    document.getElementById('heatmapView').className = 'btn btn-sm btn-primary';
                }
                break;
        }
    }

    showIndividualMarkers() {
        this.markers.forEach(marker => {
            marker.addTo(this.map);
        });
        console.log('📍 Showing individual markers');
    }

    showClusteredMarkers() {
        this.clusterGroup.clearLayers();
        this.markers.forEach(marker => {
            this.clusterGroup.addLayer(marker);
        });
        this.map.addLayer(this.clusterGroup);
        console.log('🔗 Showing clustered markers');
    }

    showHeatmap() {
        if (typeof L.heatLayer === 'undefined') {
            console.warn('Heatmap plugin not loaded, falling back to clustered view');
            this.switchView('cluster');
            return;
        }

        const heatData = this.reportData.map(report => [
            parseFloat(report.latitude),
            parseFloat(report.longitude),
            this.getHeatIntensity(report.priority, report.status)
        ]);

        this.heatmapLayer = L.heatLayer(heatData, {
            radius: 25,
            blur: 15,
            maxZoom: 17,
            gradient: {
                0.0: '#98c1d9',
                0.5: '#3d5a80',
                0.7: '#ee6c4d',
                1.0: '#dc3545'
            }
        }).addTo(this.map);

        console.log('🔥 Showing heatmap');
    }

    getHeatIntensity(priority, status) {
        if (status === 'resolved' || status === 'closed') return 0.3;
        
        switch (priority) {
            case 'urgent': return 1.0;
            case 'high': return 0.8;
            case 'medium': return 0.6;
            case 'low': return 0.4;
            default: return 0.5;
        }
    }

    clearMapLayers() {
        this.markers.forEach(marker => {
            this.map.removeLayer(marker);
        });
        
        if (this.clusterGroup) {
            this.map.removeLayer(this.clusterGroup);
        }
        
        if (this.heatmapLayer) {
            this.map.removeLayer(this.heatmapLayer);
        }
    }

    clearMarkers() {
        this.clearMapLayers();
        this.markers = [];
    }

    centerMapOnData() {
        if (this.reportData.length === 0) return;

        const group = new L.featureGroup(this.markers);
        this.map.fitBounds(group.getBounds().pad(0.1));
    }

    centerOnReport(reportId) {
        const report = this.reportData.find(r => (r.reference_id || r.id) === reportId);
        if (report) {
            this.map.setView([parseFloat(report.latitude), parseFloat(report.longitude)], 16);
        }
    }

    showReportDetails(reportId) {
        // This will integrate with the existing modal system
        if (window.AdminDashboard && window.AdminDashboard.showReportModal) {
            window.AdminDashboard.showReportModal(reportId);
        } else {
            alert('Report details: ' + reportId);
        }
    }

    // Geospatial Analysis Functions
    showDensityAnalysis() {
        console.log('🔍 Starting density analysis...');
        
        // Calculate density per grid cell
        const gridSize = 0.01; // Roughly 1km
        const densityGrid = {};
        
        this.reportData.forEach(report => {
            const gridX = Math.floor(parseFloat(report.latitude) / gridSize);
            const gridY = Math.floor(parseFloat(report.longitude) / gridSize);
            const key = `${gridX},${gridY}`;
            
            if (!densityGrid[key]) {
                densityGrid[key] = { count: 0, reports: [], center: null };
            }
            
            densityGrid[key].count++;
            densityGrid[key].reports.push(report);
        });

        // Create density overlay
        Object.keys(densityGrid).forEach(key => {
            const [gridX, gridY] = key.split(',').map(Number);
            const center = [gridX * gridSize + gridSize/2, gridY * gridSize + gridSize/2];
            const density = densityGrid[key];
            
            if (density.count > 1) {
                const circle = L.circle(center, {
                    radius: Math.min(density.count * 100, 500),
                    fillColor: density.count > 3 ? '#dc3545' : '#ffc107',
                    color: '#333',
                    weight: 1,
                    opacity: 0.8,
                    fillOpacity: 0.3
                }).addTo(this.map);
                
                circle.bindPopup(`
                    <div>
                        <h6>High Density Area</h6>
                        <p><strong>${density.count} reports</strong> in this grid cell</p>
                        <small>May require priority attention</small>
                    </div>
                `);
            }
        });

        this.showAnalysisToast('Density Analysis', `Found ${Object.keys(densityGrid).length} grid cells with report clusters`);
    }

    showDistanceAnalysis() {
        console.log('📏 Starting distance analysis...');
        
        // Find reports within close proximity
        const proximityThreshold = 0.005; // Roughly 500m
        const clusters = [];
        
        this.reportData.forEach((report1, i) => {
            const nearby = [];
            this.reportData.forEach((report2, j) => {
                if (i !== j) {
                    const distance = this.calculateDistance(
                        parseFloat(report1.latitude), parseFloat(report1.longitude),
                        parseFloat(report2.latitude), parseFloat(report2.longitude)
                    );
                    
                    if (distance < proximityThreshold) {
                        nearby.push({report: report2, distance});
                    }
                }
            });
            
            if (nearby.length > 0) {
                clusters.push({
                    center: report1,
                    nearby: nearby
                });
            }
        });

        // Visualize proximity clusters
        clusters.forEach(cluster => {
            const centerPoint = [parseFloat(cluster.center.latitude), parseFloat(cluster.center.longitude)];
            
            // Draw connection lines
            cluster.nearby.forEach(item => {
                const targetPoint = [parseFloat(item.report.latitude), parseFloat(item.report.longitude)];
                
                L.polyline([centerPoint, targetPoint], {
                    color: '#ee6c4d',
                    weight: 2,
                    opacity: 0.7,
                    dashArray: '5, 5'
                }).addTo(this.map);
            });
            
            // Add proximity circle
            L.circle(centerPoint, {
                radius: proximityThreshold * 111000, // Convert to meters
                fillColor: '#98c1d9',
                color: '#3d5a80',
                weight: 2,
                opacity: 0.6,
                fillOpacity: 0.1
            }).addTo(this.map);
        });

        this.showAnalysisToast('Distance Analysis', `Found ${clusters.length} proximity clusters`);
    }

    showTrendAnalysis() {
        console.log('📈 Starting trend analysis...');
        
        // Analyze temporal patterns
        const trends = {
            daily: {},
            weekly: {},
            monthly: {},
            byType: {},
            byPriority: {}
        };
        
        this.reportData.forEach(report => {
            const date = new Date(report.created_at);
            const day = date.toISOString().split('T')[0];
            const week = this.getWeekNumber(date);
            const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            
            // Daily trends
            trends.daily[day] = (trends.daily[day] || 0) + 1;
            
            // Weekly trends
            trends.weekly[week] = (trends.weekly[week] || 0) + 1;
            
            // Monthly trends
            trends.monthly[month] = (trends.monthly[month] || 0) + 1;
            
            // By type
            trends.byType[report.issue_type] = (trends.byType[report.issue_type] || 0) + 1;
            
            // By priority
            trends.byPriority[report.priority] = (trends.byPriority[report.priority] || 0) + 1;
        });
        
        // Show trend summary
        const summary = `
            <div>
                <h6>Trend Analysis Summary</h6>
                <p><strong>Most Active Day:</strong> ${this.getMostActive(trends.daily)}</p>
                <p><strong>Common Issue:</strong> ${this.formatIssueType(this.getMostActive(trends.byType))}</p>
                <p><strong>Priority Distribution:</strong> ${this.getMostActive(trends.byPriority)}</p>
            </div>
        `;
        
        // Create a trend marker at the center of the map
        const center = this.map.getCenter();
        L.marker([center.lat, center.lng], {
            icon: L.divIcon({
                className: 'trend-marker',
                html: '<div style="background: #17a2b8; color: white; padding: 5px 10px; border-radius: 15px; font-size: 12px;"><i class="fas fa-chart-line"></i> Trends</div>',
                iconSize: [80, 30]
            })
        }).addTo(this.map).bindPopup(summary);

        this.showAnalysisToast('Trend Analysis', 'Temporal patterns analyzed and displayed');
    }

    getMostActive(obj) {
        return Object.keys(obj).reduce((a, b) => obj[a] > obj[b] ? a : b);
    }

    getWeekNumber(date) {
        const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
        const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
        return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    }

    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Earth's radius in km
        const dLat = this.deg2rad(lat2 - lat1);
        const dLon = this.deg2rad(lon2 - lon1);
        const a = 
            Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    }

    deg2rad(deg) {
        return deg * (Math.PI/180);
    }

    showAnalysisToast(title, message) {
        // Create and show a toast notification
        const toast = document.createElement('div');
        toast.className = 'toast position-fixed top-0 end-0 m-3';
        toast.style.zIndex = '9999';
        toast.innerHTML = `
            <div class="toast-header">
                <i class="fas fa-chart-area text-primary me-2"></i>
                <strong class="me-auto">${title}</strong>
                <button type="button" class="btn-close" data-bs-dismiss="toast"></button>
            </div>
            <div class="toast-body">
                ${message}
            </div>
        `;
        
        document.body.appendChild(toast);
        const bsToast = new bootstrap.Toast(toast);
        bsToast.show();
        
        // Remove from DOM after it's hidden
        toast.addEventListener('hidden.bs.toast', () => {
            document.body.removeChild(toast);
        });
    }

    exportMapData() {
        const exportData = {
            reports: this.reportData,
            summary: {
                totalReports: this.reportData.length,
                byStatus: this.groupBy(this.reportData, 'status'),
                byPriority: this.groupBy(this.reportData, 'priority'),
                byType: this.groupBy(this.reportData, 'issue_type')
            },
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(exportData, null, 2)], {
            type: 'application/json'
        });
        
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `map-data-export-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showAnalysisToast('Export Complete', 'Map data exported successfully');
    }

    groupBy(array, key) {
        return array.reduce((groups, item) => {
            const value = item[key];
            groups[value] = (groups[value] || 0) + 1;
            return groups;
        }, {});
    }

    // Method to refresh map data
    async refreshData() {
        console.log('🔄 Refreshing map data...');
        await this.loadReportData();
    }
}

// Initialize the map manager when the script loads
let mapManager;

// Auto-initialize if DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        mapManager = new InteractiveMapManager();
        window.mapManager = mapManager; // Make globally accessible
    });
} else {
    mapManager = new InteractiveMapManager();
    window.mapManager = mapManager;
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = InteractiveMapManager;
}