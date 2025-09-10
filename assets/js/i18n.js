/**
 * Internationalization (i18n) System for Multi-Language Support
 * Supports English, Hindi, Spanish, French, and Arabic
 */

class InternationalizationManager {
    constructor() {
        this.currentLanguage = 'en';
        this.translations = {};
        this.supportedLanguages = {
            'en': { name: 'English', flag: '🇬🇧', direction: 'ltr' },
            'hi': { name: 'हिंदी', flag: '🇮🇳', direction: 'ltr' },
            'gu': { name: 'ગુજરાતી', flag: '🇮🇳', direction: 'ltr' }
        };
        this.init();
    }

    async init() {
        await this.loadTranslations();
        this.loadSavedLanguage();
        this.createLanguageSwitcher();
        this.applyTranslations();
    }

    async loadTranslations() {
        // Load translation data (can be extended to load from external files)
        this.translations = {
            en: {
                // Header & Navigation
                'site.title': 'Public Feedback System',
                'site.subtitle': 'Report electricity issues and suggest improvements for your community',
                'nav.checkReport': 'Check My Report',
                'nav.adminAccess': 'Admin Access',
                'nav.dashboard': 'Dashboard',
                'nav.reports': 'Active Reports',
                'nav.completed': 'Completed Reports',
                'nav.map': 'Interactive Map',
                'nav.analytics': 'Predictive Analytics',
                'nav.logout': 'Logout',

                // Form Labels
                'form.title': 'Submit Your Report',
                'form.issueType': 'Type of Issue',
                'form.selectIssueType': 'Select issue type...',
                'form.priority': 'Priority Level',
                'form.description': 'Description of Issue',
                'form.descriptionPlaceholder': 'Please provide a detailed description of the issue you\'re experiencing...',
                'form.charactersMinimum': 'characters (minimum 20)',
                'form.location': 'Location Information',
                'form.addressPlaceholder': 'Enter complete address (House No, Society, Area, City, State)',
                'form.autoDetectLocation': 'Auto-Detect Location',
                'form.clearLocation': 'Clear Location',
                'form.contact': 'Contact Information',
                'form.namePlaceholder': 'Your full name',
                'form.phonePlaceholder': 'Your phone number',
                'form.emailPlaceholder': 'your.email@example.com',
                'form.photos': 'Photos (Optional)',
                'form.photosHelp': 'Upload photos of the issue (Max 5 files, 5MB each)',
                'form.notifications': 'Send me email updates about this issue',
                'form.submit': 'Submit Report',
                'form.clear': 'Clear Form',
                
                // Validation Messages
                'validation.selectIssueType': 'Please select the type of issue you\'re reporting.',
                'validation.descriptionRequired': 'Please provide a detailed description (minimum 20 characters).',

                // Issue Types
                'issue.power_outage': '⚡ Power Outage',
                'issue.broken_pole': '🏗️ Broken Electricity Pole',
                'issue.damaged_wire': '⚠️ Damaged Wire/Cable',
                'issue.safety_concern': '🛡️ Safety Concern',
                'issue.billing_issue': '💳 Billing Issue',
                'issue.service_improvement': '💡 Service Improvement Suggestion',
                'issue.other': '📝 Other',

                // Priority Levels
                'priority.low': 'Low',
                'priority.medium': 'Medium',
                'priority.high': 'High',
                'priority.urgent': 'Urgent',

                // Status
                'status.reported': 'Reported',
                'status.in_progress': 'In Progress',
                'status.resolved': 'Resolved',
                'status.closed': 'Closed',

                // Messages
                'message.success': 'Report Submitted Successfully',
                'message.error': 'Error submitting report',
                'message.loading': 'Loading...',
                'message.submitting': 'Submitting...',
                
                // Page Titles
                'page.checkReportTitle': 'Check Report Status - Public Feedback System',
                
                // Check Report Form
                'form.referenceId': 'Reference ID',
                'form.referenceIdPlaceholder': 'Enter your report reference ID',
                'form.referenceIdHelp': 'Enter the reference ID you received when submitting your report',
                'form.referenceIdExample': 'Example: REP202501001, REF20250106XXXX',
                'form.checkStatus': 'Check Status',
                'form.backToForm': 'Back to Report Form',

                // Map & Analytics
                'map.title': 'View Reports in Your Area',
                'map.legend': 'Map Legend',
                'map.tip': 'Helpful Tip',
                'map.description': 'See reports from your neighborhood to understand common issues and avoid duplicate submissions.',
                'map.markers': 'Individual Markers',
                'map.cluster': 'Clustered View',
                'map.heatmap': 'Heatmap View',
                'map.analysis': 'Analysis',
                'analytics.title': 'Predictive Analytics',
                'analytics.maintenance': 'Maintenance Planning',
                'analytics.prediction': 'Equipment Failure Prediction'
            },

            hi: {
                // Header & Navigation (Hindi)
                'site.title': 'सार्वजनिक फीडबैक सिस्टम',
                'site.subtitle': 'बिजली की समस्याओं की रिपोर्ट करें और अपने समुदाय के लिए सुधार सुझाएं',
                'nav.checkReport': 'मेरी रिपोर्ट देखें',
                'nav.adminAccess': 'एडमिन एक्सेस',
                'nav.dashboard': 'डैशबोर्ड',
                'nav.reports': 'सक्रिय रिपोर्ट्स',
                'nav.completed': 'पूर्ण रिपोर्ट्स',
                'nav.users': 'यूजर प्रबंधन',
                'nav.settings': 'सेटिंग्स',
                'nav.logout': 'लॉगआउट',

                // Form Labels (Hindi)
                'form.title': 'अपनी रिपोर्ट जमा करें',
                'form.issueType': 'समस्या का प्रकार',
                'form.selectIssueType': 'समस्या का प्रकार चुनें...',
                'form.priority': 'प्राथमिकता स्तर',
                'form.description': 'समस्या का विवरण',
                'form.descriptionPlaceholder': 'कृपया अपनी समस्या का विस्तृत विवरण दें...',
                'form.charactersMinimum': 'अक्षर (न्यूनतम 20)',
                'form.location': 'स्थान की जानकारी',
                'form.addressPlaceholder': 'पूरा पता दर्ज करें (मकान नं, सोसाइटी, क्षेत्र, शहर, राज्य)',
                'form.autoDetectLocation': 'स्थान स्वचालित खोजें',
                'form.clearLocation': 'स्थान साफ़ करें',
                'form.contact': 'संपर्क जानकारी',
                'form.namePlaceholder': 'आपका पूरा नाम',
                'form.phonePlaceholder': 'आपका फोन नंबर',
                'form.emailPlaceholder': 'आपका.ईमेल@उदाहरण.कॉम',
                'form.photos': 'फोटो (वैकल्पिक)',
                'form.photosHelp': 'समस्या की फोटो अपलोड करें (अधिकतम 5 फाइल, प्रत्येक 5MB)',
                'form.notifications': 'इस समस्या के बारे में मुझे ईमेल अपडेट भेजें',
                'form.submit': 'रिपोर्ट जमा करें',
                'form.clear': 'फॉर्म साफ़ करें',
                
                // Validation Messages (Hindi)
                'validation.selectIssueType': 'कृपया समस्या का प्रकार चुनें।',
                'validation.descriptionRequired': 'कृपया विस्तृत विवरण दें (न्यूनतम 20 अक्षर)।',

                // Issue Types (Hindi)
                'issue.power_outage': '⚡ बिजली कटौती',
                'issue.broken_pole': '🏗️ टूटा हुआ बिजली का खंभा',
                'issue.damaged_wire': '⚠️ क्षतिग्रस्त तार/केबल',
                'issue.safety_concern': '🛡️ सुरक्षा चिंता',
                'issue.billing_issue': '💳 बिलिंग समस्या',
                'issue.service_improvement': '💡 सेवा सुधार सुझाव',
                'issue.other': '📝 अन्य',

                // Priority Levels (Hindi)
                'priority.low': 'कम',
                'priority.medium': 'मध्यम',
                'priority.high': 'उच्च',
                'priority.urgent': 'तत्काल',

                // Status (Hindi)
                'status.reported': 'रिपोर्ट की गई',
                'status.in_progress': 'प्रगति में',
                'status.resolved': 'हल किया गया',
                'status.closed': 'बंद',

                // Messages (Hindi)
                'message.success': 'रिपोर्ट सफलतापूर्वक जमा की गई',
                'message.error': 'रिपोर्ट जमा करने में त्रुटि',
                'message.loading': 'लोड हो रहा है...',
                'message.submitting': 'जमा कर रहे हैं...',
                
                // Page Titles (Hindi)
                'page.checkReportTitle': 'रिपोर्ट स्थिति जांचें - सार्वजनिक फीडबैक सिस्टम',
                
                // Check Report Form (Hindi)
                'form.referenceId': 'संदर्भ आईडी',
                'form.referenceIdPlaceholder': 'अपनी रिपोर्ट की संदर्भ आईडी दाखिल करें',
                'form.referenceIdHelp': 'रिपोर्ट जमा करते समय प्राप्त संदर्भ आईडी दाखिल करें',
                'form.referenceIdExample': 'उदाहरण: REP202501001, REF20250106XXXX',
                'form.checkStatus': 'स्थिति जांचें',
                'form.backToForm': 'रिपोर्ट फॉर्म पर वापस जाएं',

                // Map (Hindi)
                'map.title': 'अपने क्षेत्र में रिपोर्ट्स देखें',
                'map.legend': 'मैप लेजेंड',
                'map.tip': 'उपयोगी सुझाव',
                'map.description': 'सामान्य समस्याओं को समझने और डुप्लिकेट सबमिशन से बचने के लिए अपने पड़ोस की रिपोर्ट्स देखें।',
                'map.markers': 'व्यक्तिगत मार्करस',
                'map.cluster': 'क्लस्टर्ड व्यू',
                'map.heatmap': 'हीटमैप व्यू',
                'map.analysis': 'विश्लेषण',
                'map.density': 'घनत्व विश्लेषण',
                'map.distance': 'दूरी विश्लेषण',
                'map.trends': 'ट्रेंड विश्लेषण',
                'map.export': 'डेटा एक्सपोर्ट'
            },

            gu: {
                // Header & Navigation (Gujarati)
                'site.title': 'સાર્વજનિક ફીડબૅક સિસ્ટમ',
                'site.subtitle': 'વીજળીની સમસ્યાઓની રિપોર્ટ કરો અને તમારા સમુદાય માટે સુધારાનો સુઝાવ આપો',
                'nav.checkReport': 'મારી રિપોર્ટ જુઓ',
                'nav.adminAccess': 'એડમિન એક્સેસ',
                'nav.dashboard': 'ડૅશબોર્ડ',
                'nav.reports': 'સક્રિય રિપોર્ટ્સ',
                'nav.completed': 'પૂર્ણ રિપોર્ટ્સ',
                'nav.map': 'ઇન્ટરૅક્ટિવ મૅપ',
                'nav.analytics': 'ભવિષ્યવાણી વિશ્લેષણ',
                'nav.logout': 'લોગઆઉટ',

                // Form Labels (Gujarati)
                'form.title': 'તમારી રિપોર્ટ જમા કરો',
                'form.issueType': 'સમસ્યાનો પ્રકાર',
                'form.selectIssueType': 'સમસ્યાનો પ્રકાર પસંદ કરો...',
                'form.priority': 'પ્રાથમિકતા પટ્ટી',
                'form.description': 'સમસ્યાનું વર્ણન',
                'form.descriptionPlaceholder': 'કૃપા કરીને તમારી સમસ્યાનું વિગતવાર વર્ણન આપો...',
                'form.charactersMinimum': 'અક્ષરો (ન્યૂનતમ 20)',
                'form.location': 'સ્થળની માહિતી',
                'form.addressPlaceholder': 'સંપૂર્ણ સરનામું દાખલ કરો (ઘર નં, સોસાયટી, વિસ્તાર, શહેર, રાજ્ય)',
                'form.autoDetectLocation': 'આપોઆપ સ્થળ શોધો',
                'form.clearLocation': 'સ્થળ સાફ કરો',
                'form.contact': 'સંપર્ક માહિતી',
                'form.namePlaceholder': 'તમારું પૂરું નામ',
                'form.phonePlaceholder': 'તમારો ફોન નંબર',
                'form.emailPlaceholder': 'તમારો.ઇમેલ@ઉદાહરણ.કોમ',
                'form.photos': 'ફોટો (વૈકલ્પિક)',
                'form.photosHelp': 'સમસ્યાના ફોટો અપલોડ કરો (મહત્તમ 5 ફાઇલ, દરેક 5MB)',
                'form.notifications': 'આ સમસ્યા વિશે મને ઇમેલ અપડેટ પાઠવો',
                'form.submit': 'રિપોર્ટ જમા કરો',
                'form.clear': 'ફોર્મ સાફ કરો',
                
                // Validation Messages (Gujarati)
                'validation.selectIssueType': 'કૃપા કરીને સમસ્યાનો પ્રકાર પસંદ કરો.',
                'validation.descriptionRequired': 'કૃપા કરીને વિગતવાર વર્ણન આપો (ન્યૂનતમ 20 અક્ષરો).',

                // Issue Types (Gujarati)
                'issue.power_outage': '⚡ વીજળી કટોતી',
                'issue.broken_pole': '🏗️ ટૂટેલો વીજળીનો ખંભ',
                'issue.damaged_wire': '⚠️ ખરાબ તાર/કેબલ',
                'issue.safety_concern': '🛡️ સુરક્ષાની ચિંતા',
                'issue.billing_issue': '💳 બિલિંગ સમસ્યા',
                'issue.service_improvement': '💡 સેવા સુધારાનો સુઝાવ',
                'issue.other': '📝 અન્ય',

                // Priority Levels (Gujarati)
                'priority.low': 'ઓછું',
                'priority.medium': 'મધ્યમ',
                'priority.high': 'ઊંચું',
                'priority.urgent': 'તાત્કાલિક',

                // Status (Gujarati)
                'status.reported': 'રિપોર્ટ કરેલ',
                'status.in_progress': 'પ્રગતિમાં',
                'status.resolved': 'હલ કરેલ',
                'status.closed': 'બંધ',

                // Messages (Gujarati)
                'message.success': 'રિપોર્ટ સફળતાપૂર્વક જમા કરેલ',
                'message.error': 'રિપોર્ટ જમા કરવામાં શ્રુટિ',
                'message.loading': 'લોડ થઇ રહ્યું છે...',
                'message.submitting': 'જમા કરી રહ્યા છીએ...',
                
                // Page Titles (Gujarati)
                'page.checkReportTitle': 'રિપોર્ટ સ્થિતિ જુઓ - સાર્વજનિક ફીડબૅક સિસ્ટમ',
                
                // Check Report Form (Gujarati)
                'form.referenceId': 'સંદર્ભ આઈડી',
                'form.referenceIdPlaceholder': 'તમારી રિપોર્ટની સંદર્ભ આઈડી દાખલ કરો',
                'form.referenceIdHelp': 'રિપોર્ટ જમા કરતાં સમયે મળેલ સંદર્ભ આઈડી દાખલ કરો',
                'form.referenceIdExample': 'ઉદાહરણ: REP202501001, REF20250106XXXX',
                'form.checkStatus': 'સ્થિતિ જુઓ',
                'form.backToForm': 'રિપોર્ટ ફોર્મ પર નકરો',

                // Map & Analytics (Gujarati)
                'map.title': 'તમારા વિસ્તારમાં રિપોર્ટ્સ જુઓ',
                'map.legend': 'મૅપ લેજેંડ',
                'map.tip': 'ઉપયોગી ટિપ',
                'map.description': 'સામાન્ય સમસ્યાઓને સમજવા અને ડુપ્લિકેટ સબમિશનથી બચવા માટે તમારા પડોશની રિપોર્ટ્સ જુઓ।',
                'map.markers': 'વ્યક્તિગત માર્કર્સ',
                'map.cluster': 'ક્લસ્ટરડ વ્યૂ',
                'map.heatmap': 'હીટમૅપ વ્યૂ',
                'map.analysis': 'વિશ્લેષણ',
                'analytics.title': 'ભવિષ્યવાણી વિશ્લેષણ',
                'analytics.maintenance': 'મેન્ટેનંસ યોજના',
                'analytics.prediction': 'ઉપકરણ ફેલ્યરની ભવિષ્યવાણી'
            }
        };
    }

    loadSavedLanguage() {
        const saved = localStorage.getItem('preferredLanguage');
        if (saved && this.supportedLanguages[saved]) {
            this.currentLanguage = saved;
        } else {
            // Auto-detect browser language
            const browserLang = navigator.language.split('-')[0];
            if (this.supportedLanguages[browserLang]) {
                this.currentLanguage = browserLang;
            }
        }
    }

    createLanguageSwitcher() {
        // Create language switcher if not exists
        const existing = document.getElementById('languageSwitcher');
        if (existing) existing.remove();

        const switcher = document.createElement('div');
        switcher.id = 'languageSwitcher';
        switcher.className = 'language-switcher';
        switcher.innerHTML = `
            <div class="dropdown">
                <button class="btn btn-outline-light btn-sm dropdown-toggle" type="button" id="langDropdown" data-bs-toggle="dropdown">
                    <i class="fas fa-globe me-1"></i>
                    ${this.supportedLanguages[this.currentLanguage].flag} ${this.supportedLanguages[this.currentLanguage].name}
                </button>
                <ul class="dropdown-menu" aria-labelledby="langDropdown">
                    ${Object.keys(this.supportedLanguages).map(lang => `
                        <li>
                            <a class="dropdown-item ${lang === this.currentLanguage ? 'active' : ''}" 
                               href="#" 
                               onclick="i18nManager.switchLanguage('${lang}')">
                                ${this.supportedLanguages[lang].flag} ${this.supportedLanguages[lang].name}
                            </a>
                        </li>
                    `).join('')}
                </ul>
            </div>
        `;

        // Add to header
        const header = document.querySelector('.main-header .col-md-4, .main-header .container > .row > div:last-child');
        if (header) {
            header.prepend(switcher);
        } else {
            // Fallback: add to body
            switcher.style.position = 'fixed';
            switcher.style.top = '10px';
            switcher.style.right = '10px';
            switcher.style.zIndex = '9999';
            document.body.appendChild(switcher);
        }
    }

    switchLanguage(lang) {
        if (!this.supportedLanguages[lang]) return;
        
        this.currentLanguage = lang;
        localStorage.setItem('preferredLanguage', lang);
        
        this.applyTranslations();
        this.updateLanguageSwitcher();
        this.setDirection();
        
        // Trigger custom event for other components
        document.dispatchEvent(new CustomEvent('languageChanged', { 
            detail: { language: lang } 
        }));
    }

    applyTranslations() {
        // Apply translations to elements with data-i18n attributes
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            const translation = this.translate(key);
            
            if (element.tagName === 'INPUT' && (element.type === 'submit' || element.type === 'button')) {
                element.value = translation;
            } else if (element.tagName === 'INPUT' && element.type === 'text') {
                element.placeholder = translation;
            } else {
                element.textContent = translation;
            }
        });

        // Apply translations to placeholders
        document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
            const key = element.getAttribute('data-i18n-placeholder');
            element.placeholder = this.translate(key);
        });

        // Apply translations to titles
        document.querySelectorAll('[data-i18n-title]').forEach(element => {
            const key = element.getAttribute('data-i18n-title');
            element.title = this.translate(key);
        });
    }

    translate(key, params = {}) {
        let translation = this.translations[this.currentLanguage]?.[key] || 
                         this.translations['en']?.[key] || 
                         key;

        // Replace parameters in translation
        Object.keys(params).forEach(param => {
            translation = translation.replace(`{${param}}`, params[param]);
        });

        return translation;
    }

    updateLanguageSwitcher() {
        const button = document.getElementById('langDropdown');
        if (button) {
            const flag = this.supportedLanguages[this.currentLanguage].flag;
            const name = this.supportedLanguages[this.currentLanguage].name;
            button.innerHTML = `<i class="fas fa-globe me-1"></i>${flag} ${name}`;
        }

        // Update active state
        document.querySelectorAll('#languageSwitcher .dropdown-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const activeItem = document.querySelector(`#languageSwitcher .dropdown-item[onclick*="${this.currentLanguage}"]`);
        if (activeItem) {
            activeItem.classList.add('active');
        }
    }

    setDirection() {
        const direction = this.supportedLanguages[this.currentLanguage].direction;
        document.documentElement.dir = direction;
        document.body.style.direction = direction;
        
        // Update specific CSS for RTL languages
        if (direction === 'rtl') {
            document.body.classList.add('rtl');
        } else {
            document.body.classList.remove('rtl');
        }
    }

    // Helper method to add translations programmatically
    addTranslations(language, translations) {
        if (!this.translations[language]) {
            this.translations[language] = {};
        }
        Object.assign(this.translations[language], translations);
    }

    // Get current language
    getCurrentLanguage() {
        return this.currentLanguage;
    }

    // Get supported languages
    getSupportedLanguages() {
        return this.supportedLanguages;
    }
}

// Initialize i18n manager
const i18nManager = new InternationalizationManager();

// Make globally accessible
window.i18nManager = i18nManager;

// Auto-translate dynamic content
document.addEventListener('DOMContentLoaded', () => {
    // Observe for dynamic content changes
    const observer = new MutationObserver(mutations => {
        mutations.forEach(mutation => {
            mutation.addedNodes.forEach(node => {
                if (node.nodeType === Node.ELEMENT_NODE) {
                    // Apply translations to newly added elements
                    const elements = node.querySelectorAll('[data-i18n], [data-i18n-placeholder], [data-i18n-title]');
                    if (elements.length > 0) {
                        setTimeout(() => i18nManager.applyTranslations(), 10);
                    }
                }
            });
        });
    });

    observer.observe(document.body, { childList: true, subtree: true });
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = InternationalizationManager;
}

console.clear();