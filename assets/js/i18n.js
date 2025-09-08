/**
 * Internationalization (i18n) System for Multi-Language Support
 * Supports English, Hindi, Spanish, French, and Arabic
 */

class InternationalizationManager {
    constructor() {
        this.currentLanguage = 'en';
        this.translations = {};
        this.supportedLanguages = {
            'en': { name: 'English', flag: '🇺🇸', direction: 'ltr' },
            'hi': { name: 'हिंदी', flag: '🇮🇳', direction: 'ltr' },
            'es': { name: 'Español', flag: '🇪🇸', direction: 'ltr' },
            'fr': { name: 'Français', flag: '🇫🇷', direction: 'ltr' },
            'ar': { name: 'العربية', flag: '🇸🇦', direction: 'rtl' }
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
                'nav.users': 'User Management',
                'nav.settings': 'Settings',
                'nav.logout': 'Logout',

                // Form Labels
                'form.title': 'Submit Your Report',
                'form.issueType': 'Type of Issue',
                'form.priority': 'Priority Level',
                'form.description': 'Description of Issue',
                'form.location': 'Location Information',
                'form.contact': 'Contact Information',
                'form.photos': 'Photos (Optional)',
                'form.notifications': 'Send me email updates about this issue',
                'form.submit': 'Submit Report',
                'form.clear': 'Clear Form',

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

                // Map
                'map.markers': 'Individual Markers',
                'map.cluster': 'Clustered View',
                'map.heatmap': 'Heatmap View',
                'map.analysis': 'Analysis',
                'map.density': 'Density Analysis',
                'map.distance': 'Distance Analysis',
                'map.trends': 'Trend Analysis',
                'map.export': 'Export Data'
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
                'form.priority': 'प्राथमिकता स्तर',
                'form.description': 'समस्या का विवरण',
                'form.location': 'स्थान की जानकारी',
                'form.contact': 'संपर्क जानकारी',
                'form.photos': 'फोटो (वैकल्पिक)',
                'form.notifications': 'इस समस्या के बारे में मुझे ईमेल अपडेट भेजें',
                'form.submit': 'रिपोर्ट जमा करें',
                'form.clear': 'फॉर्म साफ़ करें',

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

                // Map (Hindi)
                'map.markers': 'व्यक्तिगत मार्करस',
                'map.cluster': 'क्लस्टर्ड व्यू',
                'map.heatmap': 'हीटमैप व्यू',
                'map.analysis': 'विश्लेषण',
                'map.density': 'घनत्व विश्लेषण',
                'map.distance': 'दूरी विश्लेषण',
                'map.trends': 'ट्रेंड विश्लेषण',
                'map.export': 'डेटा एक्सपोर्ट'
            },

            es: {
                // Spanish translations
                'site.title': 'Sistema de Retroalimentación Pública',
                'site.subtitle': 'Reporta problemas eléctricos y sugiere mejoras para tu comunidad',
                'nav.checkReport': 'Verificar Mi Reporte',
                'nav.adminAccess': 'Acceso Administrador',
                'form.title': 'Enviar Tu Reporte',
                'form.issueType': 'Tipo de Problema',
                'form.submit': 'Enviar Reporte',
                'issue.power_outage': '⚡ Corte de Energía',
                'priority.urgent': 'Urgente',
                'message.success': 'Reporte Enviado Exitosamente'
            },

            fr: {
                // French translations
                'site.title': 'Système de Retour Public',
                'site.subtitle': 'Signaler les problèmes électriques et suggérer des améliorations pour votre communauté',
                'nav.checkReport': 'Vérifier Mon Rapport',
                'nav.adminAccess': 'Accès Administrateur',
                'form.title': 'Soumettre Votre Rapport',
                'form.issueType': 'Type de Problème',
                'form.submit': 'Soumettre le Rapport',
                'issue.power_outage': '⚡ Panne de Courant',
                'priority.urgent': 'Urgent',
                'message.success': 'Rapport Soumis avec Succès'
            },

            ar: {
                // Arabic translations
                'site.title': 'نظام التغذية الراجعة العامة',
                'site.subtitle': 'الإبلاغ عن مشاكل الكهرباء واقتراح تحسينات لمجتمعك',
                'nav.checkReport': 'فحص تقريري',
                'nav.adminAccess': 'دخول المشرف',
                'form.title': 'إرسال تقريرك',
                'form.issueType': 'نوع المشكلة',
                'form.submit': 'إرسال التقرير',
                'issue.power_outage': '⚡ انقطاع التيار',
                'priority.urgent': 'عاجل',
                'message.success': 'تم إرسال التقرير بنجاح'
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