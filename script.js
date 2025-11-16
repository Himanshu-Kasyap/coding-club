// Cross-browser compatibility and polyfills
(function() {
    'use strict';
    
    // Polyfill for Object.values (IE support)
    if (!Object.values) {
        Object.values = function(obj) {
            return Object.keys(obj).map(function(key) {
                return obj[key];
            });
        };
    }
    
    // Polyfill for Array.from (IE support)
    if (!Array.from) {
        Array.from = function(arrayLike) {
            return Array.prototype.slice.call(arrayLike);
        };
    }
    
    // Polyfill for String.prototype.includes (IE support)
    if (!String.prototype.includes) {
        String.prototype.includes = function(search, start) {
            if (typeof start !== 'number') {
                start = 0;
            }
            
            if (start + search.length > this.length) {
                return false;
            } else {
                return this.indexOf(search, start) !== -1;
            }
        };
    }
    
    // Polyfill for Array.prototype.includes (IE support)
    if (!Array.prototype.includes) {
        Array.prototype.includes = function(searchElement, fromIndex) {
            return this.indexOf(searchElement, fromIndex) !== -1;
        };
    }
    
    // Polyfill for Element.closest (IE support)
    if (!Element.prototype.closest) {
        Element.prototype.closest = function(selector) {
            var element = this;
            while (element && element.nodeType === 1) {
                if (element.matches && element.matches(selector)) {
                    return element;
                }
                element = element.parentElement || element.parentNode;
            }
            return null;
        };
    }
    
    // Polyfill for Element.matches (IE support)
    if (!Element.prototype.matches) {
        Element.prototype.matches = 
            Element.prototype.matchesSelector || 
            Element.prototype.mozMatchesSelector ||
            Element.prototype.msMatchesSelector || 
            Element.prototype.oMatchesSelector || 
            Element.prototype.webkitMatchesSelector ||
            function(s) {
                var matches = (this.document || this.ownerDocument).querySelectorAll(s);
                var i = matches.length;
                while (--i >= 0 && matches.item(i) !== this) {}
                return i > -1;
            };
    }
    
    // Polyfill for classList (IE9 support)
    if (!('classList' in document.createElement('_'))) {
        (function(view) {
            if (!('Element' in view)) return;
            
            var classListProp = 'classList',
                protoProp = 'prototype',
                elemCtrProto = view.Element[protoProp],
                objCtr = Object,
                strTrim = String[protoProp].trim || function() {
                    return this.replace(/^\s+|\s+$/g, '');
                },
                arrIndexOf = Array[protoProp].indexOf || function(item) {
                    var i = 0, len = this.length;
                    for (; i < len; i++) {
                        if (i in this && this[i] === item) {
                            return i;
                        }
                    }
                    return -1;
                },
                DOMTokenList = function(el) {
                    this.el = el;
                    var classes = el.className.replace(/^\s+|\s+$/g, '').split(/\s+/);
                    for (var i = 0; i < classes.length; i++) {
                        this.push(classes[i]);
                    }
                    this._updateClassName = function() {
                        el.className = this.toString();
                    };
                },
                testEl = document.createElement('span');
            
            DOMTokenList[protoProp] = [];
            DOMTokenList[protoProp].item = function(i) {
                return this[i] || null;
            };
            DOMTokenList[protoProp].contains = function(token) {
                token += '';
                return arrIndexOf.call(this, token) !== -1;
            };
            DOMTokenList[protoProp].add = function() {
                var tokens = arguments;
                for (var i = 0, l = tokens.length; i < l; i++) {
                    var token = tokens[i] + '';
                    if (arrIndexOf.call(this, token) === -1) {
                        this.push(token);
                    }
                }
                this._updateClassName();
            };
            DOMTokenList[protoProp].remove = function() {
                var tokens = arguments;
                for (var i = 0, l = tokens.length; i < l; i++) {
                    var token = tokens[i] + '';
                    var index = arrIndexOf.call(this, token);
                    if (index !== -1) {
                        this.splice(index, 1);
                    }
                }
                this._updateClassName();
            };
            DOMTokenList[protoProp].toggle = function(token, force) {
                token += '';
                var result = this.contains(token),
                    method = result ? force !== true && 'remove' : force !== false && 'add';
                if (method) {
                    this[method](token);
                }
                if (force === true || force === false) {
                    return force;
                } else {
                    return !result;
                }
            };
            DOMTokenList[protoProp].toString = function() {
                return this.join(' ');
            };
            
            if (objCtr.defineProperty) {
                var defineProperty = function(object, name, definition) {
                    if (definition.value) definition.writable = true;
                    objCtr.defineProperty(object, name, definition);
                };
                try {
                    defineProperty(elemCtrProto, classListProp, {
                        get: function() {
                            return new DOMTokenList(this);
                        },
                        enumerable: true,
                        configurable: true
                    });
                } catch (ex) {
                    if (ex.number === -0x7FF5EC54) {
                        defineProperty(elemCtrProto, classListProp, {
                            get: function() {
                                return new DOMTokenList(this);
                            }
                        });
                    }
                }
            } else if (objCtr[protoProp].__defineGetter__) {
                elemCtrProto.__defineGetter__(classListProp, function() {
                    return new DOMTokenList(this);
                });
            }
        }(self));
    }
    
    // Browser detection for specific fixes
    window.browserInfo = {
        isIE: navigator.userAgent.indexOf('MSIE') !== -1 || navigator.userAgent.indexOf('Trident/') !== -1,
        isEdge: navigator.userAgent.indexOf('Edge/') !== -1,
        isFirefox: navigator.userAgent.indexOf('Firefox') !== -1,
        isSafari: navigator.userAgent.indexOf('Safari') !== -1 && navigator.userAgent.indexOf('Chrome') === -1,
        isChrome: navigator.userAgent.indexOf('Chrome') !== -1,
        isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
    };
    
    // Add browser-specific classes to body for CSS targeting
    var browserClasses = [];
    if (window.browserInfo.isIE) browserClasses.push('browser-ie');
    if (window.browserInfo.isEdge) browserClasses.push('browser-edge');
    if (window.browserInfo.isFirefox) browserClasses.push('browser-firefox');
    if (window.browserInfo.isSafari) browserClasses.push('browser-safari');
    if (window.browserInfo.isChrome) browserClasses.push('browser-chrome');
    if (window.browserInfo.isMobile) browserClasses.push('is-mobile');
    
    document.addEventListener('DOMContentLoaded', function() {
        var body = document.body;
        for (var i = 0; i < browserClasses.length; i++) {
            body.classList.add(browserClasses[i]);
        }
        
        // Check for reduced motion preference
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            body.classList.add('no-animations');
        }
    });
    
    // Console polyfill for older browsers
    if (!window.console) {
        window.console = {
            log: function() {},
            error: function() {},
            warn: function() {},
            info: function() {}
        };
    }
})();

// Data Models
class User {
    constructor(data = {}) {
        this.id = data.id || this.generateId();
        this.name = data.name || '';
        this.email = data.email || '';
        this.points = data.points || 0;
        this.memberSince = data.memberSince || new Date();
        this.level = data.level || this.calculateLevel();
        this.achievements = data.achievements || [];
        this.isAdmin = data.isAdmin || false;
    }

    generateId() {
        return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    calculateLevel() {
        if (this.points >= 1000) return 'Expert';
        if (this.points >= 500) return 'Advanced';
        if (this.points >= 200) return 'Intermediate';
        return 'Beginner';
    }

    addAchievement(achievement) {
        this.achievements.push(achievement);
        this.points += achievement.pointsEarned;
        this.level = this.calculateLevel();
    }

    validate() {
        const errors = [];
        if (!this.name || this.name.trim().length < 2) {
            errors.push('Name must be at least 2 characters long');
        }
        if (!this.email || !this.isValidEmail(this.email)) {
            errors.push('Valid email address is required');
        }
        if (this.points < 0) {
            errors.push('Points cannot be negative');
        }
        return errors;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
}

class Event {
    constructor(data = {}) {
        this.id = data.id || this.generateId();
        this.title = data.title || '';
        this.description = data.description || '';
        this.date = data.date || new Date();
        this.type = data.type || 'upcoming';
        this.difficulty = data.difficulty || 'beginner';
        this.maxParticipants = data.maxParticipants || 50;
        this.registeredCount = data.registeredCount || 0;
        this.winner = data.winner || null;
        this.pointsAwarded = data.pointsAwarded || 0;
    }

    generateId() {
        return 'event_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    validate() {
        const errors = [];
        if (!this.title || this.title.trim().length < 3) {
            errors.push('Event title must be at least 3 characters long');
        }
        if (!this.description || this.description.trim().length < 10) {
            errors.push('Event description must be at least 10 characters long');
        }
        if (!['upcoming', 'past'].includes(this.type)) {
            errors.push('Event type must be either "upcoming" or "past"');
        }
        if (!['beginner', 'intermediate', 'advanced'].includes(this.difficulty)) {
            errors.push('Event difficulty must be "beginner", "intermediate", or "advanced"');
        }
        if (this.maxParticipants < 1) {
            errors.push('Maximum participants must be at least 1');
        }
        if (this.registeredCount < 0) {
            errors.push('Registered count cannot be negative');
        }
        return errors;
    }

    isUpcoming() {
        return this.type === 'upcoming' && new Date(this.date) > new Date();
    }

    isPast() {
        return this.type === 'past' || new Date(this.date) <= new Date();
    }
}

class Project {
    constructor(data = {}) {
        this.id = data.id || this.generateId();
        this.title = data.title || '';
        this.description = data.description || '';
        this.requiredSkills = data.requiredSkills || [];
        this.teamSize = data.teamSize || 1;
        this.contactEmail = data.contactEmail || '';
        this.contactDiscord = data.contactDiscord || '';
        this.createdBy = data.createdBy || '';
        this.createdDate = data.createdDate || new Date();
        this.status = data.status || 'open';
    }

    generateId() {
        return 'project_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    validate() {
        const errors = [];
        if (!this.title || this.title.trim().length < 3) {
            errors.push('Project title must be at least 3 characters long');
        }
        if (!this.description || this.description.trim().length < 20) {
            errors.push('Project description must be at least 20 characters long');
        }
        if (!this.requiredSkills || this.requiredSkills.length === 0) {
            errors.push('At least one required skill must be specified');
        }
        if (this.teamSize < 1 || this.teamSize > 20) {
            errors.push('Team size must be between 1 and 20');
        }
        if (!this.contactEmail || !this.isValidEmail(this.contactEmail)) {
            errors.push('Valid contact email is required');
        }
        if (!['open', 'in-progress', 'completed'].includes(this.status)) {
            errors.push('Project status must be "open", "in-progress", or "completed"');
        }
        return errors;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
}

class Contact {
    constructor(data = {}) {
        this.id = data.id || this.generateId();
        this.name = data.name || '';
        this.role = data.role || 'coordinator';
        this.email = data.email || '';
        this.specialty = data.specialty || '';
        this.photo = data.photo || '';
        this.bio = data.bio || '';
    }

    generateId() {
        return 'contact_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    validate() {
        const errors = [];
        if (!this.name || this.name.trim().length < 2) {
            errors.push('Contact name must be at least 2 characters long');
        }
        if (!['leader', 'co-leader', 'coordinator'].includes(this.role)) {
            errors.push('Contact role must be "leader", "co-leader", or "coordinator"');
        }
        if (!this.email || !this.isValidEmail(this.email)) {
            errors.push('Valid email address is required');
        }
        return errors;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
}

// Local Storage Utilities
class LocalStorageManager {
    constructor() {
        this.keys = {
            users: 'coding_club_users',
            events: 'coding_club_events',
            projects: 'coding_club_projects',
            contacts: 'coding_club_contacts',
            currentUser: 'coding_club_current_user'
        };
    }

    // Generic storage methods
    save(key, data) {
        try {
            const serializedData = JSON.stringify(data);
            localStorage.setItem(key, serializedData);
            return true;
        } catch (error) {
            console.error('Error saving to localStorage:', error);
            return false;
        }
    }

    load(key, defaultValue = null) {
        try {
            const serializedData = localStorage.getItem(key);
            if (serializedData === null) {
                return defaultValue;
            }
            return JSON.parse(serializedData);
        } catch (error) {
            console.error('Error loading from localStorage:', error);
            return defaultValue;
        }
    }

    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Error removing from localStorage:', error);
            return false;
        }
    }

    clear() {
        try {
            Object.values(this.keys).forEach(key => {
                localStorage.removeItem(key);
            });
            return true;
        } catch (error) {
            console.error('Error clearing localStorage:', error);
            return false;
        }
    }

    // User-specific methods
    saveUsers(users) {
        return this.save(this.keys.users, users);
    }

    loadUsers() {
        const userData = this.load(this.keys.users, []);
        return userData.map(user => new User(user));
    }

    saveCurrentUser(user) {
        return this.save(this.keys.currentUser, user);
    }

    loadCurrentUser() {
        const userData = this.load(this.keys.currentUser, null);
        return userData ? new User(userData) : null;
    }

    // Event-specific methods
    saveEvents(events) {
        return this.save(this.keys.events, events);
    }

    loadEvents() {
        const eventData = this.load(this.keys.events, []);
        return eventData.map(event => new Event(event));
    }

    // Project-specific methods
    saveProjects(projects) {
        return this.save(this.keys.projects, projects);
    }

    loadProjects() {
        const projectData = this.load(this.keys.projects, []);
        return projectData.map(project => new Project(project));
    }

    // Contact-specific methods
    saveContacts(contacts) {
        return this.save(this.keys.contacts, contacts);
    }

    loadContacts() {
        const contactData = this.load(this.keys.contacts, []);
        return contactData.map(contact => new Contact(contact));
    }

    // Utility methods
    isStorageAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (error) {
            return false;
        }
    }

    getStorageSize() {
        let total = 0;
        Object.values(this.keys).forEach(key => {
            const item = localStorage.getItem(key);
            if (item) {
                total += item.length;
            }
        });
        return total;
    }
}

// Data Validation Utilities
class DataValidator {
    static validateUser(userData) {
        const user = new User(userData);
        return user.validate();
    }

    static validateEvent(eventData) {
        const event = new Event(eventData);
        return event.validate();
    }

    static validateProject(projectData) {
        const project = new Project(projectData);
        return project.validate();
    }

    static validateContact(contactData) {
        const contact = new Contact(contactData);
        return contact.validate();
    }

    static validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    static validateRequired(value, fieldName) {
        if (!value || (typeof value === 'string' && value.trim().length === 0)) {
            return `${fieldName} is required`;
        }
        return null;
    }

    static validateLength(value, minLength, maxLength, fieldName) {
        if (typeof value !== 'string') {
            return `${fieldName} must be a string`;
        }
        if (value.length < minLength) {
            return `${fieldName} must be at least ${minLength} characters long`;
        }
        if (maxLength && value.length > maxLength) {
            return `${fieldName} must be no more than ${maxLength} characters long`;
        }
        return null;
    }

    static validateNumber(value, min, max, fieldName) {
        if (typeof value !== 'number' || isNaN(value)) {
            return `${fieldName} must be a valid number`;
        }
        if (min !== undefined && value < min) {
            return `${fieldName} must be at least ${min}`;
        }
        if (max !== undefined && value > max) {
            return `${fieldName} must be no more than ${max}`;
        }
        return null;
    }
}

// Initialize storage manager
const storageManager = new LocalStorageManager();

// Performance utilities
class PerformanceUtils {
    // Debounce function to limit function calls
    static debounce(func, wait, immediate) {
        let timeout;
        return function executedFunction() {
            const context = this;
            const args = arguments;
            const later = function() {
                timeout = null;
                if (!immediate) func.apply(context, args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func.apply(context, args);
        };
    }
    
    // Throttle function to limit function execution frequency
    static throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
    
    // Lazy loading for images
    static lazyLoadImages() {
        const images = document.querySelectorAll('img[data-src]');
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        images.forEach(img => imageObserver.observe(img));
    }
    
    // Optimize DOM queries by caching selectors
    static createElementCache() {
        return {
            cache: new Map(),
            get: function(selector) {
                if (!this.cache.has(selector)) {
                    this.cache.set(selector, document.querySelector(selector));
                }
                return this.cache.get(selector);
            },
            getAll: function(selector) {
                if (!this.cache.has(selector + '_all')) {
                    this.cache.set(selector + '_all', document.querySelectorAll(selector));
                }
                return this.cache.get(selector + '_all');
            },
            clear: function() {
                this.cache.clear();
            }
        };
    }
    
    // Batch DOM updates to prevent layout thrashing
    static batchDOMUpdates(updates) {
        requestAnimationFrame(() => {
            updates.forEach(update => update());
        });
    }
    
    // Measure and log performance
    static measurePerformance(name, fn) {
        const start = performance.now();
        const result = fn();
        const end = performance.now();
        console.log(`${name} took ${end - start} milliseconds`);
        return result;
    }
}

// Create global element cache
const elementCache = PerformanceUtils.createElementCache();

// Mock Data Generator
class MockDataGenerator {
    static generateMockUsers() {
        return [
            new User({
                id: 'user_1',
                name: 'Alice Johnson',
                email: 'alice.johnson@email.com',
                points: 1250,
                memberSince: new Date('2023-09-15'),
                isAdmin: true,
                achievements: [
                    {
                        eventId: 'event_1',
                        eventName: 'JavaScript Challenge',
                        date: new Date('2024-01-15'),
                        pointsEarned: 150
                    },
                    {
                        eventId: 'event_2',
                        eventName: 'React Hackathon',
                        date: new Date('2024-02-20'),
                        pointsEarned: 200
                    },
                    {
                        eventId: 'event_3',
                        eventName: 'Algorithm Contest',
                        date: new Date('2024-03-10'),
                        pointsEarned: 180
                    }
                ]
            }),
            new User({
                id: 'user_2',
                name: 'Bob Smith',
                email: 'bob.smith@email.com',
                points: 980,
                memberSince: new Date('2023-10-01'),
                isAdmin: false,
                achievements: [
                    {
                        eventId: 'event_4',
                        eventName: 'CSS Design Challenge',
                        date: new Date('2024-01-25'),
                        pointsEarned: 120
                    },
                    {
                        eventId: 'event_5',
                        eventName: 'Python Workshop',
                        date: new Date('2024-02-15'),
                        pointsEarned: 100
                    }
                ]
            }),
            new User({
                id: 'user_3',
                name: 'Charlie Davis',
                email: 'charlie.davis@email.com',
                points: 750,
                memberSince: new Date('2023-11-10'),
                isAdmin: false,
                achievements: [
                    {
                        eventId: 'event_6',
                        eventName: 'Database Design Contest',
                        date: new Date('2024-03-05'),
                        pointsEarned: 160
                    }
                ]
            }),
            new User({
                id: 'user_4',
                name: 'Diana Wilson',
                email: 'diana.wilson@email.com',
                points: 650,
                memberSince: new Date('2024-01-05'),
                isAdmin: false,
                achievements: [
                    {
                        eventId: 'event_7',
                        eventName: 'Mobile App Challenge',
                        date: new Date('2024-02-28'),
                        pointsEarned: 140
                    }
                ]
            }),
            new User({
                id: 'user_5',
                name: 'Eva Martinez',
                email: 'eva.martinez@email.com',
                points: 420,
                memberSince: new Date('2024-02-01'),
                isAdmin: false,
                achievements: [
                    {
                        eventId: 'event_8',
                        eventName: 'Git Workshop',
                        date: new Date('2024-03-15'),
                        pointsEarned: 80
                    }
                ]
            })
        ];
    }

    static generateMockEvents() {
        return [
            // Upcoming Events
            new Event({
                id: 'event_upcoming_1',
                title: 'Full-Stack Web Development Challenge',
                description: 'Build a complete web application using modern technologies. Teams will have 48 hours to create a functional app with both frontend and backend components.',
                date: new Date('2024-12-15'),
                type: 'upcoming',
                difficulty: 'advanced',
                maxParticipants: 30,
                registeredCount: 18,
                pointsAwarded: 200
            }),
            new Event({
                id: 'event_upcoming_2',
                title: 'Introduction to Machine Learning',
                description: 'A beginner-friendly workshop covering the basics of machine learning, including hands-on exercises with Python and popular ML libraries.',
                date: new Date('2024-12-08'),
                type: 'upcoming',
                difficulty: 'beginner',
                maxParticipants: 50,
                registeredCount: 35,
                pointsAwarded: 100
            }),
            new Event({
                id: 'event_upcoming_3',
                title: 'Cybersecurity CTF Competition',
                description: 'Capture The Flag competition focusing on web security, cryptography, and network security challenges.',
                date: new Date('2024-12-22'),
                type: 'upcoming',
                difficulty: 'intermediate',
                maxParticipants: 40,
                registeredCount: 22,
                pointsAwarded: 180
            }),
            new Event({
                id: 'event_upcoming_4',
                title: 'Mobile App Development Workshop',
                description: 'Learn to build cross-platform mobile applications using React Native. Perfect for beginners wanting to get into mobile development.',
                date: new Date('2025-01-10'),
                type: 'upcoming',
                difficulty: 'intermediate',
                maxParticipants: 25,
                registeredCount: 12,
                pointsAwarded: 150
            }),
            
            // Past Events
            new Event({
                id: 'event_1',
                title: 'JavaScript Challenge',
                description: 'A competitive programming challenge focused on JavaScript algorithms and problem-solving skills.',
                date: new Date('2024-01-15'),
                type: 'past',
                difficulty: 'intermediate',
                maxParticipants: 40,
                registeredCount: 35,
                winner: 'Alice Johnson',
                pointsAwarded: 150
            }),
            new Event({
                id: 'event_2',
                title: 'React Hackathon',
                description: '24-hour hackathon where teams built innovative React applications. Judged on creativity, functionality, and code quality.',
                date: new Date('2024-02-20'),
                type: 'past',
                difficulty: 'advanced',
                maxParticipants: 60,
                registeredCount: 48,
                winner: 'Alice Johnson',
                pointsAwarded: 200
            }),
            new Event({
                id: 'event_3',
                title: 'Algorithm Contest',
                description: 'Competitive programming contest featuring data structures and algorithms challenges of varying difficulty.',
                date: new Date('2024-03-10'),
                type: 'past',
                difficulty: 'advanced',
                maxParticipants: 30,
                registeredCount: 28,
                winner: 'Alice Johnson',
                pointsAwarded: 180
            }),
            new Event({
                id: 'event_4',
                title: 'CSS Design Challenge',
                description: 'Creative challenge to design and implement beautiful, responsive web layouts using only HTML and CSS.',
                date: new Date('2024-01-25'),
                type: 'past',
                difficulty: 'beginner',
                maxParticipants: 35,
                registeredCount: 30,
                winner: 'Bob Smith',
                pointsAwarded: 120
            }),
            new Event({
                id: 'event_5',
                title: 'Python Workshop',
                description: 'Hands-on workshop covering Python fundamentals, data structures, and practical programming exercises.',
                date: new Date('2024-02-15'),
                type: 'past',
                difficulty: 'beginner',
                maxParticipants: 50,
                registeredCount: 42,
                winner: 'Bob Smith',
                pointsAwarded: 100
            }),
            new Event({
                id: 'event_6',
                title: 'Database Design Contest',
                description: 'Challenge to design efficient database schemas and write optimized SQL queries for real-world scenarios.',
                date: new Date('2024-03-05'),
                type: 'past',
                difficulty: 'intermediate',
                maxParticipants: 25,
                registeredCount: 20,
                winner: 'Charlie Davis',
                pointsAwarded: 160
            }),
            new Event({
                id: 'event_7',
                title: 'Mobile App Challenge',
                description: 'Competition to develop innovative mobile applications addressing real-world problems.',
                date: new Date('2024-02-28'),
                type: 'past',
                difficulty: 'intermediate',
                maxParticipants: 30,
                registeredCount: 24,
                winner: 'Diana Wilson',
                pointsAwarded: 140
            }),
            new Event({
                id: 'event_8',
                title: 'Git Workshop',
                description: 'Comprehensive workshop on version control with Git, covering branching, merging, and collaboration workflows.',
                date: new Date('2024-03-15'),
                type: 'past',
                difficulty: 'beginner',
                maxParticipants: 40,
                registeredCount: 38,
                winner: 'Eva Martinez',
                pointsAwarded: 80
            })
        ];
    }

    static generateMockProjects() {
        return [
            new Project({
                id: 'project_1',
                title: 'E-Commerce Platform',
                description: 'Building a full-featured e-commerce platform with user authentication, product catalog, shopping cart, and payment integration. Looking for developers passionate about creating scalable web applications.',
                requiredSkills: ['React', 'Node.js', 'MongoDB', 'Express', 'Payment APIs'],
                teamSize: 4,
                contactEmail: 'alice.johnson@email.com',
                contactDiscord: 'alice_codes#1234',
                createdBy: 'Alice Johnson',
                createdDate: new Date('2024-11-01'),
                status: 'open'
            }),
            new Project({
                id: 'project_2',
                title: 'Task Management Mobile App',
                description: 'Developing a cross-platform mobile application for task and project management with real-time collaboration features. The app will include task assignment, progress tracking, and team communication.',
                requiredSkills: ['React Native', 'Firebase', 'JavaScript', 'UI/UX Design'],
                teamSize: 3,
                contactEmail: 'bob.smith@email.com',
                contactDiscord: 'bob_dev#5678',
                createdBy: 'Bob Smith',
                createdDate: new Date('2024-10-15'),
                status: 'in-progress'
            }),
            new Project({
                id: 'project_3',
                title: 'AI-Powered Study Assistant',
                description: 'Creating an intelligent study assistant that uses machine learning to personalize learning experiences. The system will analyze study patterns and provide customized recommendations.',
                requiredSkills: ['Python', 'Machine Learning', 'TensorFlow', 'Flask', 'Data Analysis'],
                teamSize: 5,
                contactEmail: 'charlie.davis@email.com',
                contactDiscord: 'charlie_ml#9012',
                createdBy: 'Charlie Davis',
                createdDate: new Date('2024-11-10'),
                status: 'open'
            }),
            new Project({
                id: 'project_4',
                title: 'Blockchain Voting System',
                description: 'Developing a secure, transparent voting system using blockchain technology. The project aims to create a tamper-proof digital voting platform for organizations and communities.',
                requiredSkills: ['Solidity', 'Web3.js', 'Ethereum', 'React', 'Cryptography'],
                teamSize: 4,
                contactEmail: 'diana.wilson@email.com',
                contactDiscord: 'diana_blockchain#3456',
                createdBy: 'Diana Wilson',
                createdDate: new Date('2024-10-28'),
                status: 'open'
            }),
            new Project({
                id: 'project_5',
                title: 'Social Media Analytics Dashboard',
                description: 'Building a comprehensive analytics dashboard for social media management. The platform will aggregate data from multiple social networks and provide insights through interactive visualizations.',
                requiredSkills: ['Vue.js', 'D3.js', 'Python', 'API Integration', 'Data Visualization'],
                teamSize: 3,
                contactEmail: 'eva.martinez@email.com',
                contactDiscord: 'eva_analytics#7890',
                createdBy: 'Eva Martinez',
                createdDate: new Date('2024-11-05'),
                status: 'open'
            }),
            new Project({
                id: 'project_6',
                title: 'IoT Home Automation System',
                description: 'Creating a smart home automation system using IoT devices and sensors. The project includes developing both hardware interfaces and a web-based control panel.',
                requiredSkills: ['Arduino', 'Raspberry Pi', 'JavaScript', 'MQTT', 'Hardware Programming'],
                teamSize: 4,
                contactEmail: 'john.doe@email.com',
                contactDiscord: 'john_iot#2468',
                createdBy: 'John Doe',
                createdDate: new Date('2024-09-20'),
                status: 'completed'
            })
        ];
    }

    static generateMockContacts() {
        return [
            new Contact({
                id: 'contact_1',
                name: 'Sarah Chen',
                role: 'leader',
                email: 'sarah.chen@codingclub.org',
                specialty: 'Full-Stack Development & Club Leadership',
                photo: 'https://via.placeholder.com/150x150?text=SC',
                bio: 'Computer Science senior with 3+ years of experience in web development. Passionate about building inclusive tech communities and mentoring new developers.'
            }),
            new Contact({
                id: 'contact_2',
                name: 'Michael Rodriguez',
                role: 'co-leader',
                email: 'michael.rodriguez@codingclub.org',
                specialty: 'Machine Learning & Data Science',
                photo: 'https://via.placeholder.com/150x150?text=MR',
                bio: 'Graduate student specializing in AI and machine learning. Leads workshops on data science and helps organize technical competitions.'
            }),
            new Contact({
                id: 'contact_3',
                name: 'Jessica Park',
                role: 'co-leader',
                email: 'jessica.park@codingclub.org',
                specialty: 'Mobile Development & UI/UX',
                photo: 'https://via.placeholder.com/150x150?text=JP',
                bio: 'Software engineering student with expertise in mobile app development and user experience design. Coordinates design workshops and hackathons.'
            }),
            new Contact({
                id: 'contact_4',
                name: 'David Thompson',
                role: 'coordinator',
                email: 'david.thompson@codingclub.org',
                specialty: 'Event Coordination',
                photo: 'https://via.placeholder.com/150x150?text=DT',
                bio: 'Business student with a passion for technology. Manages event logistics, schedules, and coordinates with external speakers and sponsors.'
            }),
            new Contact({
                id: 'contact_5',
                name: 'Lisa Wang',
                role: 'coordinator',
                email: 'lisa.wang@codingclub.org',
                specialty: 'Technical Coordination',
                photo: 'https://via.placeholder.com/150x150?text=LW',
                bio: 'Computer engineering student specializing in systems programming and cybersecurity. Manages technical infrastructure and security workshops.'
            }),
            new Contact({
                id: 'contact_6',
                name: 'Alex Kumar',
                role: 'coordinator',
                email: 'alex.kumar@codingclub.org',
                specialty: 'Community Coordination',
                photo: 'https://via.placeholder.com/150x150?text=AK',
                bio: 'Information systems student focused on community building and member engagement. Organizes social events and manages club communications.'
            })
        ];
    }

    static initializeMockData() {
        // Check if data already exists
        const existingUsers = storageManager.loadUsers();
        const existingEvents = storageManager.loadEvents();
        const existingProjects = storageManager.loadProjects();
        const existingContacts = storageManager.loadContacts();

        // Only initialize if no data exists
        if (existingUsers.length === 0) {
            const users = this.generateMockUsers();
            storageManager.saveUsers(users);
            
            // Set Alice as the current user for demo purposes
            storageManager.saveCurrentUser(users[0]);
            console.log('Mock users initialized');
        }

        if (existingEvents.length === 0) {
            const events = this.generateMockEvents();
            storageManager.saveEvents(events);
            console.log('Mock events initialized');
        }

        if (existingProjects.length === 0) {
            const projects = this.generateMockProjects();
            storageManager.saveProjects(projects);
            console.log('Mock projects initialized');
        }

        if (existingContacts.length === 0) {
            const contacts = this.generateMockContacts();
            storageManager.saveContacts(contacts);
            console.log('Mock contacts initialized');
        }

        console.log('Mock data initialization complete');
    }

    static resetAllData() {
        storageManager.clear();
        this.initializeMockData();
        console.log('All data reset and reinitialized');
    }
}

// Optimized Router class for handling hash-based navigation
class Router {
    constructor() {
        this.routes = {
            'dashboard': 'dashboard',
            'events': 'events',
            'leaderboard': 'leaderboard',
            'projects': 'projects',
            'contact': 'contact'
        };
        this.defaultRoute = 'dashboard';
        this.currentRoute = null;
        this.isTransitioning = false;
        
        // Cache DOM elements for better performance
        this.pageElements = new Map();
        this.navLinks = new Map();
        
        // Debounced route handler to prevent rapid navigation
        this.debouncedRouteHandler = PerformanceUtils.debounce(
            this.handleRouteChange.bind(this), 
            100
        );
    }
    
    // Initialize the router
    init() {
        console.log('Router initialized');
        
        // Cache page elements and nav links
        this.cacheElements();
        
        // Listen for hash changes with debouncing
        window.addEventListener('hashchange', this.debouncedRouteHandler);
        
        // Handle initial page load
        console.log('Handling initial route');
        this.handleRouteChange();
    }
    
    // Cache DOM elements for better performance
    cacheElements() {
        // Cache page elements
        Object.values(this.routes).forEach(pageId => {
            const element = document.getElementById(pageId);
            if (element) {
                this.pageElements.set(pageId, element);
            }
        });
        
        // Cache navigation links
        const navLinks = document.querySelectorAll('.nav-link[data-page]');
        navLinks.forEach(link => {
            const page = link.getAttribute('data-page');
            if (page) {
                this.navLinks.set(page, link);
            }
        });
    }
    
    // Handle route changes with performance optimization
    handleRouteChange() {
        // Prevent multiple simultaneous transitions
        if (this.isTransitioning) {
            return;
        }
        
        try {
            const hash = window.location.hash.slice(1); // Remove the # symbol
            const route = hash || this.defaultRoute;
            
            if (this.isValidRoute(route)) {
                this.showPage(route);
                this.currentRoute = route;
            } else {
                // Invalid route, redirect to default
                console.warn(`Invalid route: ${route}. Redirecting to ${this.defaultRoute}`);
                window.location.hash = this.defaultRoute;
            }
        } catch (error) {
            console.error('Error handling route change:', error);
            // Fallback to default route
            this.showPage(this.defaultRoute);
            this.currentRoute = this.defaultRoute;
        }
    }
    
    // Check if route is valid
    isValidRoute(route) {
        return this.routes.hasOwnProperty(route);
    }
    
    // Navigate to a specific route
    navigateTo(route, replace = false) {
        if (!this.isValidRoute(route)) {
            console.warn(`Invalid route: ${route}. Using default route: ${this.defaultRoute}`);
            route = this.defaultRoute;
        }
        
        // Prevent unnecessary navigation to the same route
        if (this.currentRoute === route) {
            return;
        }
        
        try {
            // Update URL hash
            if (replace) {
                window.location.replace(`#${route}`);
            } else {
                window.location.hash = route;
            }
        } catch (error) {
            console.error('Error navigating to route:', error);
            // Fallback: directly show the page without updating hash
            this.showPage(route);
            this.currentRoute = route;
        }
    }
    
    // Optimized page display with performance improvements
    showPage(pageId) {
        // Prevent multiple transitions
        if (this.isTransitioning) {
            return;
        }
        
        console.log('Showing page:', pageId);
        
        // Use cached elements for better performance
        const targetPage = this.pageElements.get(pageId) || document.getElementById(pageId);
        if (!targetPage) {
            console.error(`Page not found: ${pageId}`);
            return;
        }
        
        // Cache the target page if not already cached
        if (!this.pageElements.has(pageId)) {
            this.pageElements.set(pageId, targetPage);
        }
        
        this.isTransitioning = true;
        
        // Get current active page using cached query
        const currentPage = document.querySelector('.page.active');
        
        if (currentPage && currentPage !== targetPage) {
            // Use requestAnimationFrame for smoother animations
            requestAnimationFrame(() => {
                currentPage.classList.add('fade-out');
                
                // Use more efficient timing
                setTimeout(() => {
                    // Batch DOM updates
                    PerformanceUtils.batchDOMUpdates([
                        () => currentPage.classList.remove('active', 'fade-out'),
                        () => targetPage.classList.add('active', 'fade-in'),
                        () => this.updateNavigation(pageId),
                        () => this.updatePageTitle(pageId)
                    ]);
                    
                    // Clean up animation class
                    setTimeout(() => {
                        targetPage.classList.remove('fade-in');
                        this.isTransitioning = false;
                        
                        // Initialize page-specific managers after transition
                        this.initializePageManagers(pageId);
                    }, 250);
                    
                }, 150);
            });
        } else {
            // No transition needed, show immediately
            requestAnimationFrame(() => {
                PerformanceUtils.batchDOMUpdates([
                    () => targetPage.classList.add('active'),
                    () => this.updateNavigation(pageId),
                    () => this.updatePageTitle(pageId)
                ]);
                
                this.isTransitioning = false;
                this.initializePageManagers(pageId);
            });
        }
        
        // Scroll to top efficiently
        if (window.scrollY > 0) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }
    
    // Initialize page-specific managers
    initializePageManagers(pageId) {
        if (pageId === 'events') {
            initializeEventsManager();
        } else if (pageId === 'projects') {
            initializeProjectsManager();
            projectsManager.init();
        }
            
            // Scroll to top of page
            window.scrollTo(0, 0);
            
            console.log('Page displayed successfully:', pageId);
        } else {
            console.error('Page not found:', pageId);
        }
        
        // Update navigation active state
        this.updateNavigation(pageId);
    }
    
    // Update the page title
    updatePageTitle(pageId) {
        const pageTitles = {
            'dashboard': 'Dashboard - Coding Club',
            'events': 'Events - Coding Club',
            'leaderboard': 'Leaderboard - Coding Club',
            'projects': 'Projects - Coding Club',
            'contact': 'Contact - Coding Club'
        };
        
        document.title = pageTitles[pageId] || 'Coding Club';
    }
    
    // Optimized navigation update using cached elements
    updateNavigation(activePageId) {
        // Use cached nav links for better performance
        this.navLinks.forEach((link, page) => {
            if (page === activePageId) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
        
        // Fallback for any uncached links
        if (this.navLinks.size === 0) {
            const navLinks = document.querySelectorAll('.nav-link');
            navLinks.forEach(link => {
                const page = link.getAttribute('data-page');
                if (page === activePageId) {
                    link.classList.add('active');
                } else {
                    link.classList.remove('active');
                }
                // Cache the link for future use
                if (page) {
                    this.navLinks.set(page, link);
                }
            });
        }
    }
    
    // Get current route
    getCurrentRoute() {
        return this.currentRoute;
    }
    
    // Go back in history
    goBack() {
        window.history.back();
    }
    
    // Go forward in history
    goForward() {
        window.history.forward();
    }
}

// Initialize router instance
const router = new Router();

// Utility functions for external use
window.navigateTo = function(route) {
    router.navigateTo(route);
};

window.getCurrentRoute = function() {
    return router.getCurrentRoute();
};

// Handle browser back/forward buttons and page refresh
window.addEventListener('popstate', function(event) {
    // The router's hashchange listener will handle this
    // This is just for additional browser compatibility
});

// Handle page visibility changes (when user switches tabs)
document.addEventListener('visibilitychange', function() {
    if (!document.hidden) {
        // Page became visible, ensure we're on the correct route
        router.handleRouteChange();
    }
});

// Application initialization
function init() {
    console.log('Initializing Coding Club Website...');
    
    // Initialize mock data
    MockDataGenerator.initializeMockData();
    
    // Set up navigation
    setupNavigation();
    
    // Set up mobile navigation
    setupMobileNavigation();
    
    // Initialize router
    router.init();
    
    console.log('Initialization complete');
}

// Navigation setup
function setupNavigation() {
    // Handle navigation clicks
    const navLinks = document.querySelectorAll('.nav-link');
    console.log(`Found ${navLinks.length} navigation links`);
    
    navLinks.forEach((link, index) => {
        const pageId = link.dataset.page;
        console.log(`Setting up navigation for link ${index}: ${pageId}`);
        
        // Remove existing listeners to prevent duplicates
        link.removeEventListener('click', handleNavClick);
        link.removeEventListener('keydown', handleNavKeydown);
        
        // Add click event listener
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const pageId = this.dataset.page;
            
            console.log(`Navigation clicked: ${pageId}`);
            
            // Use router to navigate
            router.navigateTo(pageId);
            
            // Close mobile menu if open
            closeMobileMenu();
        });
        
        // Handle keyboard navigation
        link.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const pageId = this.dataset.page;
                
                console.log(`Navigation keyboard activated: ${pageId}`);
                
                router.navigateTo(pageId);
                closeMobileMenu();
            }
        });
    });
    
    console.log('Navigation setup completed');
}

// Helper functions for event handling
function handleNavClick(e) {
    e.preventDefault();
    const pageId = this.dataset.page;
    router.navigateTo(pageId);
    closeMobileMenu();
}

function handleNavKeydown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const pageId = this.dataset.page;
        router.navigateTo(pageId);
        closeMobileMenu();
    }
}

// Mobile Navigation Setup
function setupMobileNavigation() {
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    
    if (navToggle && navMenu) {
        // Remove any existing event listeners to prevent duplicates
        navToggle.removeEventListener('click', toggleMobileMenu);
        
        // Add click event listener
        navToggle.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            toggleMobileMenu();
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
                closeMobileMenu();
            }
        });
        
        // Close menu on escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                closeMobileMenu();
            }
        });
        
        // Close menu on window resize to desktop size
        window.addEventListener('resize', PerformanceUtils.debounce(function() {
            if (window.innerWidth > 768) {
                closeMobileMenu();
            }
        }, 250));
        
        console.log('Mobile navigation setup completed');
    } else {
        console.error('Navigation elements not found');
    }
}

// Toggle mobile menu
function toggleMobileMenu() {
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    
    if (navToggle && navMenu) {
        const isCurrentlyActive = navMenu.classList.contains('active');
        
        // Toggle classes
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
        
        // Update aria-expanded for accessibility
        const isExpanded = navMenu.classList.contains('active');
        navToggle.setAttribute('aria-expanded', isExpanded.toString());
        
        // Manage body scroll and nav-open class
        if (isExpanded) {
            document.body.classList.add('nav-open');
            document.body.style.overflow = 'hidden';
        } else {
            document.body.classList.remove('nav-open');
            document.body.style.overflow = '';
        }
        
        console.log('Mobile menu toggled:', isExpanded ? 'opened' : 'closed');
    }
}

// Close mobile menu
function closeMobileMenu() {
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    
    if (navToggle && navMenu) {
        navToggle.classList.remove('active');
        navMenu.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('nav-open');
        document.body.style.overflow = '';
        
        console.log('Mobile menu closed');
    }
}// D
ashboard Page Functionality
class DashboardManager {
    constructor() {
        this.currentUser = null;
        this.levelThresholds = {
            'Beginner': { min: 0, max: 199 },
            'Intermediate': { min: 200, max: 499 },
            'Advanced': { min: 500, max: 999 },
            'Expert': { min: 1000, max: Infinity }
        };
    }

    // Initialize dashboard when page loads
    init() {
        this.loadCurrentUser();
        this.renderUserProfile();
        this.renderAchievements();
    }

    // Load current user data
    loadCurrentUser() {
        // For demo purposes, we'll use the first user as the current user
        // In a real app, this would be based on authentication
        const users = storageManager.loadUsers();
        if (users && users.length > 0) {
            this.currentUser = users[0]; // Alice Johnson as default user
            storageManager.saveCurrentUser(this.currentUser);
        } else {
            // Fallback user if no data exists
            this.currentUser = new User({
                name: 'Demo User',
                email: 'demo@codingclub.org',
                points: 150,
                memberSince: new Date('2024-01-01'),
                achievements: []
            });
        }
    }

    // Render user profile information
    renderUserProfile() {
        if (!this.currentUser) {
            console.error('No current user data available');
            return;
        }

        try {
            // Update user name and initials
            const nameElement = document.getElementById('user-name');
            const initialsElement = document.getElementById('user-initials');
            const emailElement = document.getElementById('user-email');
            const memberSinceElement = document.getElementById('member-since');

            if (nameElement) {
                nameElement.textContent = this.currentUser.name;
            }

            if (initialsElement) {
                initialsElement.textContent = this.getInitials(this.currentUser.name);
            }

            if (emailElement) {
                emailElement.textContent = this.currentUser.email;
            }

            if (memberSinceElement) {
                memberSinceElement.textContent = this.formatDate(this.currentUser.memberSince);
            }

            // Update stats
            this.updateStats();

            // Update level progress
            this.updateLevelProgress();

        } catch (error) {
            console.error('Error rendering user profile:', error);
        }
    }

    // Get user initials from name
    getInitials(name) {
        if (!name) return '--';
        
        const nameParts = name.trim().split(' ');
        if (nameParts.length === 1) {
            return nameParts[0].charAt(0).toUpperCase();
        }
        
        return (nameParts[0].charAt(0) + nameParts[nameParts.length - 1].charAt(0)).toUpperCase();
    }

    // Format date for display
    formatDate(date) {
        if (!date) return '--';
        
        const dateObj = new Date(date);
        const options = { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        
        return dateObj.toLocaleDateString('en-US', options);
    }

    // Update user statistics
    updateStats() {
        const pointsElement = document.getElementById('user-points');
        const levelElement = document.getElementById('user-level');
        const achievementsElement = document.getElementById('user-achievements-count');

        if (pointsElement) {
            pointsElement.textContent = this.currentUser.points.toLocaleString();
        }

        if (levelElement) {
            levelElement.textContent = this.currentUser.level || this.calculateLevel(this.currentUser.points);
        }

        if (achievementsElement) {
            achievementsElement.textContent = this.currentUser.achievements ? this.currentUser.achievements.length : 0;
        }
    }

    // Calculate user level based on points
    calculateLevel(points) {
        for (const [level, threshold] of Object.entries(this.levelThresholds)) {
            if (points >= threshold.min && points <= threshold.max) {
                return level;
            }
        }
        return 'Beginner';
    }

    // Update level progress bar
    updateLevelProgress() {
        const currentLevel = this.currentUser.level || this.calculateLevel(this.currentUser.points);
        const currentPoints = this.currentUser.points;
        
        const progressTextElement = document.getElementById('progress-text');
        const progressFillElement = document.getElementById('progress-fill');

        // Calculate progress to next level
        let nextLevelThreshold, currentLevelMin, progressPercentage;

        switch (currentLevel) {
            case 'Beginner':
                currentLevelMin = 0;
                nextLevelThreshold = 200;
                break;
            case 'Intermediate':
                currentLevelMin = 200;
                nextLevelThreshold = 500;
                break;
            case 'Advanced':
                currentLevelMin = 500;
                nextLevelThreshold = 1000;
                break;
            case 'Expert':
                currentLevelMin = 1000;
                nextLevelThreshold = null; // Max level
                break;
            default:
                currentLevelMin = 0;
                nextLevelThreshold = 200;
        }

        if (nextLevelThreshold) {
            const pointsInCurrentLevel = currentPoints - currentLevelMin;
            const pointsNeededForLevel = nextLevelThreshold - currentLevelMin;
            progressPercentage = Math.min((pointsInCurrentLevel / pointsNeededForLevel) * 100, 100);

            if (progressTextElement) {
                progressTextElement.textContent = `${pointsInCurrentLevel}/${pointsNeededForLevel}`;
            }
        } else {
            // Expert level - show as complete
            progressPercentage = 100;
            if (progressTextElement) {
                progressTextElement.textContent = 'Max Level Reached';
            }
        }

        if (progressFillElement) {
            progressFillElement.style.width = `${progressPercentage}%`;
        }
    }

    // Refresh dashboard data
    refresh() {
        this.loadCurrentUser();
        this.renderUserProfile();
        this.renderAchievements();
    }

    // Update user points (for admin functionality)
    updateUserPoints(additionalPoints) {
        if (this.currentUser && additionalPoints > 0) {
            this.currentUser.points += additionalPoints;
            this.currentUser.level = this.calculateLevel(this.currentUser.points);
            
            // Save updated user data
            storageManager.saveCurrentUser(this.currentUser);
            
            // Update display
            this.updateStats();
            this.updateLevelProgress();
            
            return true;
        }
        return false;
    }
}

// Initialize dashboard manager
const dashboardManager = new DashboardManager();

// Add dashboard initialization to the router
const originalDashboardRoute = router.routes.dashboard;
router.routes.dashboard = function() {
    originalDashboardRoute.call(router);
    dashboardManager.init();
};

    // Render user achievements
    renderAchievements() {
        const achievementsContent = document.getElementById('achievements-content');
        const achievementsEmpty = document.getElementById('achievements-empty');
        const achievementsTotal = document.getElementById('achievements-total');

        if (!achievementsContent || !achievementsEmpty || !achievementsTotal) {
            console.error('Achievement elements not found');
            return;
        }

        const achievements = this.currentUser.achievements || [];
        
        // Update achievements count
        const totalWins = achievements.length;
        achievementsTotal.textContent = `${totalWins} ${totalWins === 1 ? 'win' : 'wins'}`;

        if (achievements.length === 0) {
            // Show empty state
            achievementsContent.style.display = 'none';
            achievementsEmpty.style.display = 'block';
        } else {
            // Show achievements
            achievementsContent.style.display = 'flex';
            achievementsEmpty.style.display = 'none';
            
            // Sort achievements by date (most recent first)
            const sortedAchievements = [...achievements].sort((a, b) => 
                new Date(b.date) - new Date(a.date)
            );

            // Clear existing content
            achievementsContent.innerHTML = '';

            // Render each achievement
            sortedAchievements.forEach((achievement, index) => {
                const achievementElement = this.createAchievementElement(achievement, index);
                achievementsContent.appendChild(achievementElement);
            });
        }
    }

    // Create achievement element
    createAchievementElement(achievement, index) {
        const achievementDiv = document.createElement('div');
        achievementDiv.className = 'achievement-item';
        
        // Add animation delay for staggered appearance
        achievementDiv.style.animationDelay = `${index * 0.1}s`;

        const iconDiv = document.createElement('div');
        iconDiv.className = 'achievement-icon';
        iconDiv.textContent = this.getAchievementIcon(achievement.eventName);

        const detailsDiv = document.createElement('div');
        detailsDiv.className = 'achievement-details';

        const nameDiv = document.createElement('div');
        nameDiv.className = 'achievement-name';
        nameDiv.textContent = achievement.eventName;

        const metaDiv = document.createElement('div');
        metaDiv.className = 'achievement-meta';

        const dateSpan = document.createElement('span');
        dateSpan.className = 'achievement-date';
        dateSpan.innerHTML = `📅 ${this.formatAchievementDate(achievement.date)}`;

        const pointsSpan = document.createElement('span');
        pointsSpan.className = 'achievement-points';
        pointsSpan.innerHTML = `⭐ +${achievement.pointsEarned} points`;

        const badgeSpan = document.createElement('span');
        badgeSpan.className = 'achievement-badge';
        badgeSpan.textContent = 'Winner';

        metaDiv.appendChild(dateSpan);
        metaDiv.appendChild(pointsSpan);
        metaDiv.appendChild(badgeSpan);

        detailsDiv.appendChild(nameDiv);
        detailsDiv.appendChild(metaDiv);

        achievementDiv.appendChild(iconDiv);
        achievementDiv.appendChild(detailsDiv);

        return achievementDiv;
    }

    // Get achievement icon based on event name
    getAchievementIcon(eventName) {
        const iconMap = {
            'JavaScript': '🟨',
            'React': '⚛️',
            'Algorithm': '🧮',
            'CSS': '🎨',
            'Python': '🐍',
            'Database': '🗄️',
            'Mobile': '📱',
            'Git': '🔀',
            'Machine Learning': '🤖',
            'Cybersecurity': '🔒',
            'Web Development': '🌐',
            'Hackathon': '💻'
        };

        // Find matching icon based on keywords in event name
        for (const [keyword, icon] of Object.entries(iconMap)) {
            if (eventName.toLowerCase().includes(keyword.toLowerCase())) {
                return icon;
            }
        }

        // Default trophy icon
        return '🏆';
    }

    // Format achievement date
    formatAchievementDate(date) {
        if (!date) return 'Unknown date';
        
        const dateObj = new Date(date);
        const now = new Date();
        const diffTime = Math.abs(now - dateObj);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
            return 'Yesterday';
        } else if (diffDays < 7) {
            return `${diffDays} days ago`;
        } else if (diffDays < 30) {
            const weeks = Math.floor(diffDays / 7);
            return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`;
        } else if (diffDays < 365) {
            const months = Math.floor(diffDays / 30);
            return `${months} ${months === 1 ? 'month' : 'months'} ago`;
        } else {
            return dateObj.toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric' 
            });
        }
    }

    // Add new achievement (for testing or admin functionality)
    addAchievement(eventName, pointsEarned, date = new Date()) {
        if (!this.currentUser.achievements) {
            this.currentUser.achievements = [];
        }

        const newAchievement = {
            eventId: `event_${Date.now()}`,
            eventName: eventName,
            date: date,
            pointsEarned: pointsEarned
        };

        this.currentUser.achievements.push(newAchievement);
        this.currentUser.points += pointsEarned;
        this.currentUser.level = this.calculateLevel(this.currentUser.points);

        // Save updated user data
        storageManager.saveCurrentUser(this.currentUser);

        // Refresh display
        this.renderUserProfile();
        this.renderAchievements();

        return newAchievement;
    }
}

// Export dashboard manager for external use
window.dashboardManager = dashboardManager;
// Events 
Manager Class
class EventsManager {
    constructor() {
        this.events = [];
        this.upcomingEvents = [];
        this.pastEvents = [];
        this.init();
    }

    init() {
        this.loadEvents();
        this.bindEventListeners();
        this.renderEvents();
    }

    loadEvents() {
        // Load events from storage
        this.events = storageManager.loadEvents();
        
        // If no events exist, initialize with mock data
        if (this.events.length === 0) {
            this.events = MockDataGenerator.generateMockEvents();
            storageManager.saveEvents(this.events);
        }

        // Separate upcoming and past events
        this.separateEvents();
    }

    separateEvents() {
        const now = new Date();
        this.upcomingEvents = this.events.filter(event => {
            const eventDate = new Date(event.date);
            return eventDate > now || event.type === 'upcoming';
        }).sort((a, b) => new Date(a.date) - new Date(b.date));

        this.pastEvents = this.events.filter(event => {
            const eventDate = new Date(event.date);
            return eventDate <= now || event.type === 'past';
        }).sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    bindEventListeners() {
        // Add any event listeners for filtering, sorting, etc.
        // This can be expanded later for additional functionality
    }

    renderEvents() {
        this.renderUpcomingEvents();
        this.renderPastEvents();
        this.updateEventCounts();
    }

    renderUpcomingEvents() {
        const container = document.getElementById('upcoming-events-grid');
        const emptyState = document.getElementById('upcoming-events-empty');
        
        if (!container) return;

        // Clear existing content
        container.innerHTML = '';

        if (this.upcomingEvents.length === 0) {
            container.style.display = 'none';
            if (emptyState) emptyState.style.display = 'block';
            return;
        }

        container.style.display = 'grid';
        if (emptyState) emptyState.style.display = 'none';

        this.upcomingEvents.forEach(event => {
            const eventCard = this.createEventCard(event, 'upcoming');
            container.appendChild(eventCard);
        });
    }

    renderPastEvents() {
        const container = document.getElementById('past-events-grid');
        const emptyState = document.getElementById('past-events-empty');
        
        if (!container) return;

        // Clear existing content
        container.innerHTML = '';

        if (this.pastEvents.length === 0) {
            container.style.display = 'none';
            if (emptyState) emptyState.style.display = 'block';
            return;
        }

        container.style.display = 'grid';
        if (emptyState) emptyState.style.display = 'none';

        this.pastEvents.forEach(event => {
            const eventCard = this.createEventCard(event, 'past');
            container.appendChild(eventCard);
        });
    }

    createEventCard(event, type) {
        const card = document.createElement('div');
        card.className = 'event-card';
        card.setAttribute('data-event-id', event.id);

        // Event header with title and difficulty
        const header = document.createElement('div');
        header.className = 'event-header';

        const title = document.createElement('h4');
        title.className = 'event-title';
        title.textContent = event.title;

        const difficulty = document.createElement('span');
        difficulty.className = `event-difficulty ${event.difficulty}`;
        difficulty.textContent = event.difficulty;

        header.appendChild(title);
        header.appendChild(difficulty);

        // Event date
        const dateDiv = document.createElement('div');
        dateDiv.className = 'event-date';
        dateDiv.innerHTML = `
            <span class="event-date-icon">📅</span>
            <span>${this.formatEventDate(event.date)}</span>
        `;

        // Event status
        const statusDiv = document.createElement('div');
        statusDiv.className = 'event-status';
        statusDiv.innerHTML = `
            <span class="event-status-indicator ${type}"></span>
            <span class="event-status-text">${type === 'upcoming' ? 'Upcoming Event' : 'Past Event'}</span>
        `;

        // Event description
        const description = document.createElement('p');
        description.className = 'event-description';
        description.textContent = event.description;

        // Event stats
        const stats = this.createEventStats(event, type);

        // Winner section for past events
        let winnerSection = null;
        if (type === 'past' && event.winner) {
            winnerSection = this.createWinnerSection(event);
        }

        // Registration progress for upcoming events
        let progressSection = null;
        if (type === 'upcoming') {
            progressSection = this.createRegistrationProgress(event);
        }

        // Event actions
        const actions = this.createEventActions(event, type);

        // Assemble the card
        card.appendChild(header);
        card.appendChild(dateDiv);
        card.appendChild(statusDiv);
        card.appendChild(description);
        card.appendChild(stats);
        
        if (winnerSection) {
            card.appendChild(winnerSection);
        }
        
        if (progressSection) {
            card.appendChild(progressSection);
        }
        
        card.appendChild(actions);

        return card;
    }

    createEventStats(event, type) {
        const statsDiv = document.createElement('div');
        statsDiv.className = 'event-stats';

        if (type === 'upcoming') {
            statsDiv.innerHTML = `
                <div class="event-stat">
                    <div class="event-stat-value">${event.registeredCount}</div>
                    <div class="event-stat-label">Registered</div>
                </div>
                <div class="event-stat">
                    <div class="event-stat-value">${event.maxParticipants}</div>
                    <div class="event-stat-label">Max Spots</div>
                </div>
                <div class="event-stat">
                    <div class="event-stat-value">${event.pointsAwarded}</div>
                    <div class="event-stat-label">Points</div>
                </div>
            `;
        } else {
            statsDiv.innerHTML = `
                <div class="event-stat">
                    <div class="event-stat-value">${event.registeredCount}</div>
                    <div class="event-stat-label">Participants</div>
                </div>
                <div class="event-stat">
                    <div class="event-stat-value">${event.pointsAwarded}</div>
                    <div class="event-stat-label">Points Awarded</div>
                </div>
                <div class="event-stat">
                    <div class="event-stat-value">${this.getDaysAgo(event.date)}</div>
                    <div class="event-stat-label">Days Ago</div>
                </div>
            `;
        }

        return statsDiv;
    }

    createWinnerSection(event) {
        const winnerDiv = document.createElement('div');
        winnerDiv.className = 'event-winner';
        winnerDiv.innerHTML = `
            <span class="event-winner-icon">🏆</span>
            <span class="event-winner-text">
                Winner: <span class="event-winner-name">${event.winner}</span>
            </span>
        `;
        return winnerDiv;
    }

    createRegistrationProgress(event) {
        const progressDiv = document.createElement('div');
        progressDiv.className = 'registration-progress';
        
        const percentage = Math.min((event.registeredCount / event.maxParticipants) * 100, 100);
        const spotsLeft = Math.max(event.maxParticipants - event.registeredCount, 0);
        
        progressDiv.innerHTML = `
            <div class="registration-progress-label">
                <span>Registration Progress</span>
                <span>${spotsLeft} spots left</span>
            </div>
            <div class="registration-progress-bar">
                <div class="registration-progress-fill" style="width: ${percentage}%"></div>
            </div>
        `;
        
        return progressDiv;
    }

    createEventActions(event, type) {
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'event-actions';

        if (type === 'upcoming') {
            const spotsLeft = event.maxParticipants - event.registeredCount;
            const isFullyBooked = spotsLeft <= 0;
            
            actionsDiv.innerHTML = `
                <button class="event-action primary" ${isFullyBooked ? 'disabled' : ''} 
                        onclick="eventsManager.registerForEvent('${event.id}')">
                    ${isFullyBooked ? 'Fully Booked' : 'Register Now'}
                </button>
                <button class="event-action secondary" onclick="eventsManager.viewEventDetails('${event.id}')">
                    View Details
                </button>
            `;
        } else {
            actionsDiv.innerHTML = `
                <button class="event-action secondary" onclick="eventsManager.viewEventDetails('${event.id}')">
                    View Results
                </button>
                <button class="event-action secondary" onclick="eventsManager.viewEventDetails('${event.id}')">
                    View Details
                </button>
            `;
        }

        return actionsDiv;
    }

    updateEventCounts() {
        const upcomingCount = document.getElementById('upcoming-events-count');
        const pastCount = document.getElementById('past-events-count');

        if (upcomingCount) {
            const count = this.upcomingEvents.length;
            upcomingCount.textContent = `${count} ${count === 1 ? 'event' : 'events'}`;
        }

        if (pastCount) {
            const count = this.pastEvents.length;
            pastCount.textContent = `${count} ${count === 1 ? 'event' : 'events'}`;
        }
    }

    // Utility methods
    formatEventDate(date) {
        if (!date) return 'Date TBD';
        
        const eventDate = new Date(date);
        const now = new Date();
        const diffTime = eventDate.getTime() - now.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };

        const formattedDate = eventDate.toLocaleDateString('en-US', options);

        if (diffDays === 0) {
            return `Today - ${formattedDate}`;
        } else if (diffDays === 1) {
            return `Tomorrow - ${formattedDate}`;
        } else if (diffDays > 0 && diffDays <= 7) {
            return `In ${diffDays} days - ${formattedDate}`;
        } else {
            return formattedDate;
        }
    }

    getDaysAgo(date) {
        if (!date) return 'Unknown';
        
        const eventDate = new Date(date);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - eventDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        return diffDays;
    }

    // Event interaction methods
    registerForEvent(eventId) {
        const event = this.events.find(e => e.id === eventId);
        if (!event) return;

        if (event.registeredCount >= event.maxParticipants) {
            alert('Sorry, this event is fully booked!');
            return;
        }

        // Simulate registration
        event.registeredCount++;
        storageManager.saveEvents(this.events);
        
        // Refresh the display
        this.separateEvents();
        this.renderEvents();
        
        alert(`Successfully registered for "${event.title}"!`);
    }

    viewEventDetails(eventId) {
        const event = this.events.find(e => e.id === eventId);
        if (!event) return;

        // For now, show an alert with event details
        // This could be expanded to show a modal or navigate to a detailed page
        const details = `
Event: ${event.title}
Date: ${this.formatEventDate(event.date)}
Difficulty: ${event.difficulty}
Description: ${event.description}
${event.winner ? `Winner: ${event.winner}` : ''}
Points: ${event.pointsAwarded}
        `.trim();

        alert(details);
    }

    // Admin methods (for future use)
    addEvent(eventData) {
        const newEvent = new Event(eventData);
        const errors = newEvent.validate();
        
        if (errors.length > 0) {
            console.error('Event validation errors:', errors);
            return false;
        }

        this.events.push(newEvent);
        storageManager.saveEvents(this.events);
        this.separateEvents();
        this.renderEvents();
        
        return true;
    }

    updateEvent(eventId, eventData) {
        const eventIndex = this.events.findIndex(e => e.id === eventId);
        if (eventIndex === -1) return false;

        const updatedEvent = new Event({ ...this.events[eventIndex], ...eventData });
        const errors = updatedEvent.validate();
        
        if (errors.length > 0) {
            console.error('Event validation errors:', errors);
            return false;
        }

        this.events[eventIndex] = updatedEvent;
        storageManager.saveEvents(this.events);
        this.separateEvents();
        this.renderEvents();
        
        return true;
    }

    deleteEvent(eventId) {
        const eventIndex = this.events.findIndex(e => e.id === eventId);
        if (eventIndex === -1) return false;

        this.events.splice(eventIndex, 1);
        storageManager.saveEvents(this.events);
        this.separateEvents();
        this.renderEvents();
        
        return true;
    }
}

// Initialize events manager
let eventsManager;

// Initialize events manager when needed
function initializeEventsManager() {
    if (!eventsManager) {
        eventsManager = new EventsManager();
        window.eventsManager = eventsManager;
    }
}

// Leaderboard Manager Class
class LeaderboardManager {
    constructor() {
        this.users = [];
        this.currentUser = null;
        this.isInitialized = false;
    }

    init() {
        if (this.isInitialized) return;
        
        console.log('Initializing Leaderboard Manager');
        
        // Load data
        this.loadData();
        
        // Render leaderboard
        this.renderLeaderboard();
        
        // Setup admin panel if user is admin
        this.setupAdminPanel();
        
        this.isInitialized = true;
    }

    loadData() {
        // Load users from storage
        this.users = storageManager.loadUsers();
        this.currentUser = storageManager.loadCurrentUser();
        
        console.log('Loaded users for leaderboard:', this.users.length);
    }

    renderLeaderboard() {
        const tbody = document.getElementById('leaderboard-tbody');
        const countElement = document.getElementById('leaderboard-count');
        const emptyState = document.getElementById('leaderboard-empty');
        const tableContainer = document.querySelector('.leaderboard-table-container');
        
        if (!tbody || !countElement) {
            console.error('Leaderboard elements not found');
            return;
        }

        // Sort users by points (descending)
        const sortedUsers = [...this.users].sort((a, b) => b.points - a.points);
        
        // Update count
        countElement.textContent = `${sortedUsers.length} member${sortedUsers.length !== 1 ? 's' : ''}`;
        
        if (sortedUsers.length === 0) {
            // Show empty state
            if (tableContainer) tableContainer.style.display = 'none';
            if (emptyState) emptyState.style.display = 'block';
            return;
        }
        
        // Hide empty state and show table
        if (tableContainer) tableContainer.style.display = 'block';
        if (emptyState) emptyState.style.display = 'none';
        
        // Clear existing rows
        tbody.innerHTML = '';
        
        // Generate leaderboard rows
        sortedUsers.forEach((user, index) => {
            const rank = index + 1;
            const row = this.createLeaderboardRow(user, rank);
            tbody.appendChild(row);
        });
    }

    createLeaderboardRow(user, rank) {
        const row = document.createElement('tr');
        
        // Add special styling for current user
        if (this.currentUser && user.id === this.currentUser.id) {
            row.classList.add('current-user-row');
        }
        
        row.innerHTML = `
            <td class="rank-cell">
                <span class="rank-number ${this.getRankClass(rank)}">${rank}</span>
            </td>
            <td class="member-cell">
                <div class="member-avatar">
                    ${this.getUserInitials(user.name)}
                </div>
                <div class="member-info">
                    <div class="member-name">${this.escapeHtml(user.name)}</div>
                    <div class="member-email">${this.escapeHtml(user.email)}</div>
                </div>
            </td>
            <td class="points-cell">
                <div class="points-value">${user.points.toLocaleString()}</div>
                <div class="points-label">Points</div>
            </td>
            <td class="level-cell">
                <span class="level-badge ${user.level.toLowerCase()}">${user.level}</span>
            </td>
        `;
        
        return row;
    }

    getRankClass(rank) {
        if (rank === 1) return 'top-1';
        if (rank === 2) return 'top-2';
        if (rank === 3) return 'top-3';
        return '';
    }

    getUserInitials(name) {
        if (!name) return '??';
        const parts = name.trim().split(' ');
        if (parts.length >= 2) {
            return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    }

    setupAdminPanel() {
        const adminPanel = document.getElementById('admin-panel');
        const userSelect = document.getElementById('user-select');
        const form = document.getElementById('point-allocation-form');
        
        if (!adminPanel || !userSelect || !form) {
            console.error('Admin panel elements not found');
            return;
        }

        // Show admin panel only if current user is admin
        if (this.currentUser && this.currentUser.isAdmin) {
            adminPanel.style.display = 'block';
            this.populateUserSelect();
            this.setupFormHandlers();
        } else {
            adminPanel.style.display = 'none';
        }
    }

    populateUserSelect() {
        const userSelect = document.getElementById('user-select');
        if (!userSelect) return;
        
        // Clear existing options (except the first placeholder)
        userSelect.innerHTML = '<option value="">Choose a member...</option>';
        
        // Sort users alphabetically by name
        const sortedUsers = [...this.users].sort((a, b) => a.name.localeCompare(b.name));
        
        sortedUsers.forEach(user => {
            const option = document.createElement('option');
            option.value = user.id;
            option.textContent = `${user.name} (${user.points} points)`;
            userSelect.appendChild(option);
        });
    }

    setupFormHandlers() {
        const form = document.getElementById('point-allocation-form');
        if (!form) return;
        
        // Form submission
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handlePointAllocation();
        });
        
        // Form reset
        form.addEventListener('reset', () => {
            this.clearAdminFormFeedback();
        });
        
        // Real-time validation
        const userSelect = document.getElementById('user-select');
        const pointsInput = document.getElementById('points-input');
        const reasonInput = document.getElementById('reason-input');
        
        if (userSelect) {
            userSelect.addEventListener('change', () => this.validateAdminField('user'));
        }
        
        if (pointsInput) {
            pointsInput.addEventListener('blur', () => this.validateAdminField('points'));
            pointsInput.addEventListener('input', () => this.clearAdminFieldError('points'));
        }
        
        if (reasonInput) {
            reasonInput.addEventListener('blur', () => this.validateAdminField('reason'));
            reasonInput.addEventListener('input', () => this.clearAdminFieldError('reason'));
        }
    }

    validateAdminField(fieldName) {
        let isValid = true;
        let errorMessage = '';
        let successMessage = '';
        
        const userSelect = document.getElementById('user-select');
        const pointsInput = document.getElementById('points-input');
        const reasonInput = document.getElementById('reason-input');
        
        switch (fieldName) {
            case 'user':
                if (!userSelect.value) {
                    isValid = false;
                    errorMessage = 'Please select a member';
                } else {
                    successMessage = 'Member selected';
                }
                break;
                
            case 'points':
                const points = parseInt(pointsInput.value);
                if (!pointsInput.value) {
                    isValid = false;
                    errorMessage = 'Points amount is required';
                } else if (isNaN(points) || points < 1) {
                    isValid = false;
                    errorMessage = 'Points must be at least 1';
                } else if (points > 1000) {
                    isValid = false;
                    errorMessage = 'Points cannot exceed 1000';
                } else {
                    successMessage = `${points} points will be added`;
                }
                break;
                
            case 'reason':
                const reason = reasonInput.value.trim();
                if (reason && reason.length > 100) {
                    isValid = false;
                    errorMessage = 'Reason must be 100 characters or less';
                } else if (reason && reason.length > 0) {
                    successMessage = 'Reason provided';
                }
                break;
        }
        
        if (!isValid) {
            this.showAdminFieldError(fieldName, errorMessage);
        } else if (successMessage) {
            this.showAdminFieldSuccess(fieldName, successMessage);
        } else {
            this.clearAdminFieldError(fieldName);
        }
        
        return isValid;
    }

    showAdminFieldError(fieldName, message) {
        const feedbackMap = {
            'user': document.getElementById('user-select-feedback'),
            'points': document.getElementById('points-input-feedback'),
            'reason': document.getElementById('reason-input-feedback')
        };
        
        const fieldMap = {
            'user': document.getElementById('user-select'),
            'points': document.getElementById('points-input'),
            'reason': document.getElementById('reason-input')
        };
        
        const field = fieldMap[fieldName];
        const feedback = feedbackMap[fieldName];
        
        if (!field || !feedback) return;
        
        field.classList.remove('valid');
        field.classList.add('invalid');
        
        feedback.innerHTML = `<span class="form-feedback-icon">⚠️</span>${message}`;
        feedback.className = 'form-feedback error show';
    }

    showAdminFieldSuccess(fieldName, message) {
        const feedbackMap = {
            'user': document.getElementById('user-select-feedback'),
            'points': document.getElementById('points-input-feedback'),
            'reason': document.getElementById('reason-input-feedback')
        };
        
        const fieldMap = {
            'user': document.getElementById('user-select'),
            'points': document.getElementById('points-input'),
            'reason': document.getElementById('reason-input')
        };
        
        const field = fieldMap[fieldName];
        const feedback = feedbackMap[fieldName];
        
        if (!field || !feedback) return;
        
        field.classList.remove('invalid');
        field.classList.add('valid');
        
        feedback.innerHTML = `<span class="form-feedback-icon">✅</span>${message}`;
        feedback.className = 'form-feedback success show';
    }

    clearAdminFieldError(fieldName) {
        const feedbackMap = {
            'user': document.getElementById('user-select-feedback'),
            'points': document.getElementById('points-input-feedback'),
            'reason': document.getElementById('reason-input-feedback')
        };
        
        const fieldMap = {
            'user': document.getElementById('user-select'),
            'points': document.getElementById('points-input'),
            'reason': document.getElementById('reason-input')
        };
        
        const field = fieldMap[fieldName];
        const feedback = feedbackMap[fieldName];
        
        if (!field || !feedback) return;
        
        field.classList.remove('invalid', 'valid');
        feedback.className = 'form-feedback';
    }

    async handlePointAllocation() {
        const userSelect = document.getElementById('user-select');
        const pointsInput = document.getElementById('points-input');
        const reasonInput = document.getElementById('reason-input');
        
        if (!userSelect || !pointsInput) {
            this.showAdminFormMessage('Form elements not found', 'error');
            return;
        }

        // Show loading state
        this.setAdminFormLoading(true);

        // Validate all fields
        const fieldsValid = [
            this.validateAdminField('user'),
            this.validateAdminField('points'),
            this.validateAdminField('reason')
        ].every(valid => valid);

        if (!fieldsValid) {
            this.setAdminFormLoading(false);
            this.showAdminFormMessage('Please fix the validation errors above.', 'error');
            return;
        }

        const userId = userSelect.value;
        const points = parseInt(pointsInput.value);
        const reason = reasonInput ? reasonInput.value.trim() : '';
        
        // Find the user
        const userIndex = this.users.findIndex(u => u.id === userId);
        if (userIndex === -1) {
            this.setAdminFormLoading(false);
            this.showAdminFormMessage('Selected user not found', 'error');
            return;
        }
        
        // Simulate async operation
        setTimeout(() => {
            try {
                // Add points to user
                this.users[userIndex].points += points;
                this.users[userIndex].level = this.users[userIndex].calculateLevel();
                
                // Add achievement record if reason provided
                if (reason) {
                    const achievement = {
                        eventId: 'admin_allocation_' + Date.now(),
                        eventName: reason,
                        date: new Date(),
                        pointsEarned: points
                    };
                    this.users[userIndex].achievements.push(achievement);
                }
                
                // Save to storage
                storageManager.saveUsers(this.users);
                
                // Update current user if it was modified
                if (this.currentUser && this.currentUser.id === userId) {
                    this.currentUser = this.users[userIndex];
                    storageManager.saveCurrentUser(this.currentUser);
                }
                
                // Show success message
                this.showAdminFormMessage(`Successfully added ${points} points to ${this.users[userIndex].name}!`, 'success');
                
                // Re-render leaderboard
                this.renderLeaderboard();
                
                // Update user select to reflect new points
                this.populateUserSelect();
                
                // Reset form after delay
                setTimeout(() => {
                    document.getElementById('point-allocation-form').reset();
                    this.clearAdminFormFeedback();
                }, 2000);
                
            } catch (error) {
                console.error('Error allocating points:', error);
                this.showAdminFormMessage('Failed to allocate points. Please try again.', 'error');
            } finally {
                this.setAdminFormLoading(false);
            }
        }, 300);
    }

    setAdminFormLoading(loading) {
        const form = document.getElementById('point-allocation-form');
        if (!form) return;
        
        const submitBtn = form.querySelector('button[type="submit"]');
        const formElements = form.querySelectorAll('input, select, button');
        
        if (loading) {
            // Add loading class to form inputs
            formElements.forEach(element => {
                if (element.type !== 'submit') {
                    element.classList.add('loading');
                }
                element.disabled = true;
            });
            
            // Update submit button
            if (submitBtn) {
                submitBtn.innerHTML = '<span class="btn-icon">⏳</span>Adding Points...';
                submitBtn.classList.add('loading');
            }
            
            // Show loading message
            this.showAdminFormMessage('Processing point allocation...', 'info');
        } else {
            // Remove loading class from form inputs
            formElements.forEach(element => {
                element.classList.remove('loading');
                element.disabled = false;
            });
            
            // Reset submit button
            if (submitBtn) {
                submitBtn.innerHTML = '<span class="btn-icon">➕</span>Add Points';
                submitBtn.classList.remove('loading');
            }
        }
    }

    showAdminFormMessage(message, type = 'info') {
        const messageContainer = document.getElementById('admin-form-message');
        if (!messageContainer) return;
        
        const icons = {
            success: '✅',
            error: '❌',
            info: 'ℹ️'
        };
        
        messageContainer.innerHTML = `
            <span class="message-icon">${icons[type] || icons.info}</span>
            ${message}
        `;
        messageContainer.className = `message ${type} show`;
        messageContainer.style.display = 'flex';
        
        // Auto-hide success and info messages after 3 seconds
        if (type === 'success' || type === 'info') {
            setTimeout(() => {
                this.hideAdminFormMessage();
            }, 3000);
        }
    }

    hideAdminFormMessage() {
        const messageContainer = document.getElementById('admin-form-message');
        if (!messageContainer) return;
        
        messageContainer.classList.remove('show');
        setTimeout(() => {
            messageContainer.style.display = 'none';
        }, 300);
    }

    clearAdminFormFeedback() {
        this.hideAdminFormMessage();
        this.clearAdminFieldError('user');
        this.clearAdminFieldError('points');
        this.clearAdminFieldError('reason');
    }



    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Public method to refresh leaderboard data
    refresh() {
        this.loadData();
        this.renderLeaderboard();
        if (this.currentUser && this.currentUser.isAdmin) {
            this.populateUserSelect();
        }
    }
}

// Initialize leaderboard manager
let leaderboardManager;

// Initialize leaderboard manager when needed
function initializeLeaderboardManager() {
    if (!leaderboardManager) {
        leaderboardManager = new LeaderboardManager();
        window.leaderboardManager = leaderboardManager;
    }
}

// Add leaderboard initialization to the router
const originalLeaderboardRoute = router.routes.leaderboard;
router.routes.leaderboard = function() {
    originalLeaderboardRoute.call(router);
    initializeLeaderboardManager();
    leaderboardManager.init();
};// ===== P
ROJECTS PAGE FUNCTIONALITY =====

class ProjectsManager {
    constructor() {
        this.projects = [];
        this.currentUser = null;
        this.modal = null;
        this.form = null;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        
        console.log('Initializing Projects Manager');
        
        // Load data
        this.loadData();
        
        // Get DOM elements
        this.setupDOMElements();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Render projects
        this.renderProjects();
        
        this.initialized = true;
        console.log('Projects Manager initialized successfully');
    }

    loadData() {
        // Load projects from storage
        this.projects = storageManager.loadProjects();
        
        // Load current user
        this.currentUser = storageManager.loadCurrentUser();
        
        console.log('Loaded projects:', this.projects.length);
    }

    setupDOMElements() {
        // Main elements
        this.projectsGrid = document.getElementById('projects-grid');
        this.projectsCount = document.getElementById('projects-count');
        this.projectsEmpty = document.getElementById('projects-empty');
        
        // Modal elements
        this.modal = document.getElementById('project-modal');
        this.modalOverlay = document.getElementById('modal-overlay');
        this.modalClose = document.getElementById('modal-close');
        
        // Form elements
        this.form = document.getElementById('project-form');
        this.createBtn = document.getElementById('create-project-btn');
        this.cancelBtn = document.getElementById('cancel-project');
        
        // Form inputs
        this.titleInput = document.getElementById('project-title');
        this.descriptionInput = document.getElementById('project-description');
        this.skillsInput = document.getElementById('project-skills');
        this.teamSizeSelect = document.getElementById('team-size');
        this.emailInput = document.getElementById('contact-email');
        this.discordInput = document.getElementById('contact-discord');
    }

    setupEventListeners() {
        // Create project button
        if (this.createBtn) {
            this.createBtn.addEventListener('click', () => this.openCreateModal());
        }
        
        // Modal close events
        if (this.modalClose) {
            this.modalClose.addEventListener('click', () => this.closeModal());
        }
        
        if (this.modalOverlay) {
            this.modalOverlay.addEventListener('click', () => this.closeModal());
        }
        
        if (this.cancelBtn) {
            this.cancelBtn.addEventListener('click', () => this.closeModal());
        }
        
        // Form submission
        if (this.form) {
            this.form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }
        
        // Real-time form validation
        this.setupFormValidation();
        
        // Escape key to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.modal && this.modal.classList.contains('active')) {
                this.closeModal();
            }
        });
        
        // Pre-fill email with current user's email
        if (this.currentUser && this.emailInput) {
            this.emailInput.value = this.currentUser.email;
        }
    }

    setupFormValidation() {
        // Title validation
        if (this.titleInput) {
            this.titleInput.addEventListener('blur', () => this.validateField('title'));
            this.titleInput.addEventListener('input', () => this.clearFieldError('title'));
        }
        
        // Description validation
        if (this.descriptionInput) {
            this.descriptionInput.addEventListener('blur', () => this.validateField('description'));
            this.descriptionInput.addEventListener('input', () => {
                this.clearFieldError('description');
                this.updateCharacterCounter();
            });
        }
        
        // Skills validation
        if (this.skillsInput) {
            this.skillsInput.addEventListener('blur', () => this.validateField('skills'));
            this.skillsInput.addEventListener('input', () => this.clearFieldError('skills'));
        }
        
        // Email validation
        if (this.emailInput) {
            this.emailInput.addEventListener('blur', () => this.validateField('email'));
            this.emailInput.addEventListener('input', () => this.clearFieldError('email'));
        }
        
        // Team size validation
        if (this.teamSizeSelect) {
            this.teamSizeSelect.addEventListener('change', () => this.validateField('teamSize'));
        }
    }

    validateField(fieldName) {
        let isValid = true;
        let errorMessage = '';
        let successMessage = '';
        
        switch (fieldName) {
            case 'title':
                const title = this.titleInput.value.trim();
                if (!title) {
                    isValid = false;
                    errorMessage = 'Project title is required';
                } else if (title.length < 3) {
                    isValid = false;
                    errorMessage = 'Project title must be at least 3 characters long';
                } else if (title.length > 100) {
                    isValid = false;
                    errorMessage = 'Project title must be no more than 100 characters';
                } else {
                    successMessage = 'Great title!';
                }
                break;
                
            case 'description':
                const description = this.descriptionInput.value.trim();
                if (!description) {
                    isValid = false;
                    errorMessage = 'Project description is required';
                } else if (description.length < 20) {
                    isValid = false;
                    errorMessage = `Description needs ${20 - description.length} more characters`;
                } else if (description.length > 500) {
                    isValid = false;
                    errorMessage = 'Description is too long';
                } else {
                    successMessage = 'Good description!';
                }
                break;
                
            case 'skills':
                const skillsText = this.skillsInput.value.trim();
                if (!skillsText) {
                    isValid = false;
                    errorMessage = 'Required skills must be specified';
                } else {
                    const skills = skillsText.split(',').map(skill => skill.trim()).filter(skill => skill);
                    if (skills.length === 0) {
                        isValid = false;
                        errorMessage = 'At least one required skill must be specified';
                    } else if (skills.length > 10) {
                        isValid = false;
                        errorMessage = 'Too many skills listed (maximum 10)';
                    } else {
                        successMessage = `${skills.length} skill${skills.length > 1 ? 's' : ''} listed`;
                    }
                }
                break;
                
            case 'email':
                const email = this.emailInput.value.trim();
                if (!email) {
                    isValid = false;
                    errorMessage = 'Contact email is required';
                } else if (!this.isValidEmail(email)) {
                    isValid = false;
                    errorMessage = 'Please enter a valid email address';
                } else {
                    successMessage = 'Valid email address';
                }
                break;
                
            case 'teamSize':
                const teamSize = this.teamSizeSelect.value;
                if (!teamSize) {
                    isValid = false;
                    errorMessage = 'Team size must be selected';
                } else {
                    successMessage = 'Team size selected';
                }
                break;
        }
        
        if (!isValid) {
            this.showFieldError(fieldName, errorMessage);
        } else {
            this.showFieldSuccess(fieldName, successMessage);
        }
        
        return isValid;
    }

    showFieldError(fieldName, message) {
        const fieldMap = {
            'title': this.titleInput,
            'description': this.descriptionInput,
            'skills': this.skillsInput,
            'email': this.emailInput,
            'teamSize': this.teamSizeSelect
        };
        
        const feedbackMap = {
            'title': document.getElementById('project-title-feedback'),
            'description': document.getElementById('project-description-feedback'),
            'skills': document.getElementById('project-skills-feedback'),
            'email': document.getElementById('contact-email-feedback'),
            'teamSize': document.getElementById('team-size-feedback')
        };
        
        const field = fieldMap[fieldName];
        const feedback = feedbackMap[fieldName];
        
        if (!field || !feedback) return;
        
        // Add invalid class to field
        field.classList.remove('valid');
        field.classList.add('invalid');
        
        // Show error feedback
        feedback.innerHTML = `<span class="form-feedback-icon">⚠️</span>${message}`;
        feedback.className = 'form-feedback error show';
    }

    showFieldSuccess(fieldName, message = '') {
        const fieldMap = {
            'title': this.titleInput,
            'description': this.descriptionInput,
            'skills': this.skillsInput,
            'email': this.emailInput,
            'teamSize': this.teamSizeSelect
        };
        
        const feedbackMap = {
            'title': document.getElementById('project-title-feedback'),
            'description': document.getElementById('project-description-feedback'),
            'skills': document.getElementById('project-skills-feedback'),
            'email': document.getElementById('contact-email-feedback'),
            'teamSize': document.getElementById('team-size-feedback')
        };
        
        const field = fieldMap[fieldName];
        const feedback = feedbackMap[fieldName];
        
        if (!field || !feedback) return;
        
        // Add valid class to field
        field.classList.remove('invalid');
        field.classList.add('valid');
        
        // Show success feedback
        if (message) {
            feedback.innerHTML = `<span class="form-feedback-icon">✅</span>${message}`;
            feedback.className = 'form-feedback success show';
        } else {
            feedback.className = 'form-feedback';
        }
    }

    clearFieldError(fieldName) {
        const fieldMap = {
            'title': this.titleInput,
            'description': this.descriptionInput,
            'skills': this.skillsInput,
            'email': this.emailInput,
            'teamSize': this.teamSizeSelect
        };
        
        const feedbackMap = {
            'title': document.getElementById('project-title-feedback'),
            'description': document.getElementById('project-description-feedback'),
            'skills': document.getElementById('project-skills-feedback'),
            'email': document.getElementById('contact-email-feedback'),
            'teamSize': document.getElementById('team-size-feedback')
        };
        
        const field = fieldMap[fieldName];
        const feedback = feedbackMap[fieldName];
        
        if (!field || !feedback) return;
        
        // Remove validation classes
        field.classList.remove('invalid', 'valid');
        
        // Hide feedback
        feedback.className = 'form-feedback';
    }

    updateCharacterCounter() {
        const counter = document.getElementById('description-counter');
        if (!counter || !this.descriptionInput) return;
        
        const currentLength = this.descriptionInput.value.length;
        const maxLength = 500;
        const minLength = 20;
        
        counter.textContent = `${currentLength}/${maxLength} characters (minimum ${minLength})`;
        
        // Update counter styling based on length
        counter.classList.remove('warning', 'error');
        
        if (currentLength < minLength) {
            counter.classList.add('error');
        } else if (currentLength > maxLength * 0.9) {
            counter.classList.add('warning');
        }
    }

    renderProjects() {
        if (!this.projectsGrid || !this.projectsCount || !this.projectsEmpty) {
            console.error('Projects DOM elements not found');
            return;
        }

        // Update count
        this.projectsCount.textContent = `${this.projects.length} project${this.projects.length !== 1 ? 's' : ''}`;
        
        // Clear existing content
        this.projectsGrid.innerHTML = '';
        
        if (this.projects.length === 0) {
            this.projectsEmpty.style.display = 'block';
            return;
        }
        
        this.projectsEmpty.style.display = 'none';
        
        // Render each project
        this.projects.forEach(project => {
            const projectCard = this.createProjectCard(project);
            this.projectsGrid.appendChild(projectCard);
        });
    }

    createProjectCard(project) {
        const card = document.createElement('div');
        card.className = 'project-card';
        card.setAttribute('data-project-id', project.id);
        
        // Format date
        const createdDate = new Date(project.createdDate);
        const formattedDate = createdDate.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
        
        // Format skills
        const skillsHtml = project.requiredSkills.map(skill => 
            `<span class="skill-tag">${this.escapeHtml(skill.trim())}</span>`
        ).join('');
        
        // Format team size
        const teamSizeText = project.teamSize === '5+' ? '5+ members' : 
                           project.teamSize === '1' ? '1 member' : 
                           `${project.teamSize} members`;
        
        // Format contact info
        const contactItems = [];
        if (project.contactEmail) {
            contactItems.push(`
                <div class="contact-item">
                    <span class="contact-icon">📧</span>
                    <a href="mailto:${project.contactEmail}" class="contact-link">
                        ${this.escapeHtml(project.contactEmail)}
                    </a>
                </div>
            `);
        }
        
        if (project.contactDiscord) {
            contactItems.push(`
                <div class="contact-item">
                    <span class="contact-icon">💬</span>
                    <span class="contact-link">${this.escapeHtml(project.contactDiscord)}</span>
                </div>
            `);
        }
        
        card.innerHTML = `
            <div class="project-header">
                <h3 class="project-title">${this.escapeHtml(project.title)}</h3>
                <div class="project-meta">
                    <div class="project-date">
                        <span>📅</span>
                        <span>${formattedDate}</span>
                    </div>
                    ${project.createdBy ? `
                        <div class="project-creator">
                            <span>👤</span>
                            <span>by ${this.escapeHtml(project.createdBy)}</span>
                        </div>
                    ` : ''}
                </div>
            </div>
            
            <p class="project-description">${this.escapeHtml(project.description)}</p>
            
            <div class="project-skills">
                <span class="project-skills-label">Required Skills</span>
                <div class="project-skills-list">
                    ${skillsHtml}
                </div>
            </div>
            
            <div class="project-team">
                <div class="project-team-size">
                    <span class="team-icon">👥</span>
                    <span>Looking for ${teamSizeText}</span>
                </div>
                <div class="project-status ${project.status}">
                    ${project.status.replace('-', ' ')}
                </div>
            </div>
            
            <div class="project-contact">
                <span class="project-contact-label">Contact</span>
                <div class="project-contact-info">
                    ${contactItems.join('')}
                </div>
            </div>
        `;
        
        return card;
    }

    openCreateModal() {
        if (!this.modal) return;
        
        // Reset form
        if (this.form) {
            this.form.reset();
            
            // Clear all validation errors
            ['title', 'description', 'skills', 'email', 'teamSize'].forEach(field => {
                this.clearFieldError(field);
            });
            
            // Remove loading state
            this.setFormLoading(false);
            
            // Pre-fill email with current user's email
            if (this.currentUser && this.emailInput) {
                this.emailInput.value = this.currentUser.email;
            }
            
            // Initialize character counter
            this.updateCharacterCounter();
        }
        
        // Show modal
        this.modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Focus on first input
        if (this.titleInput) {
            setTimeout(() => this.titleInput.focus(), 100);
        }
    }

    closeModal() {
        if (!this.modal) return;
        
        this.modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    handleFormSubmit(e) {
        e.preventDefault();
        
        // Show loading state
        this.setFormLoading(true);
        
        // Validate all fields
        const fieldsValid = [
            this.validateField('title'),
            this.validateField('description'),
            this.validateField('skills'),
            this.validateField('email'),
            this.validateField('teamSize')
        ].every(valid => valid);
        
        if (!fieldsValid) {
            this.setFormLoading(false);
            this.showFormMessage('Please fix the validation errors above.', 'error');
            return;
        }
        
        // Get form data
        const formData = {
            title: this.titleInput.value.trim(),
            description: this.descriptionInput.value.trim(),
            requiredSkills: this.skillsInput.value.split(',').map(skill => skill.trim()).filter(skill => skill),
            teamSize: this.teamSizeSelect.value,
            contactEmail: this.emailInput.value.trim(),
            contactDiscord: this.discordInput.value.trim(),
            createdBy: this.currentUser ? this.currentUser.name : 'Anonymous',
            status: 'open'
        };
        
        // Simulate async operation (in real app, this would be an API call)
        setTimeout(() => {
            try {
                // Create new project
                const project = new Project(formData);
                
                // Validate project using the Project class validation
                const projectErrors = project.validate();
                if (projectErrors.length > 0) {
                    this.setFormLoading(false);
                    this.showFormMessage('Project validation failed: ' + projectErrors.join(', '), 'error');
                    return;
                }
                
                // Add to projects array
                this.projects.unshift(project); // Add to beginning for newest first
                
                // Save to storage
                const saved = storageManager.saveProjects(this.projects);
                if (!saved) {
                    throw new Error('Failed to save project to storage');
                }
                
                // Re-render projects
                this.renderProjects();
                
                // Show success message first
                this.showFormMessage('Project created successfully!', 'success');
                
                // Close modal after a short delay
                setTimeout(() => {
                    this.closeModal();
                }, 1500);
                
                console.log('Project created:', project);
                
            } catch (error) {
                console.error('Error creating project:', error);
                this.showFormMessage('Failed to create project. Please try again.', 'error');
            } finally {
                this.setFormLoading(false);
            }
        }, 500); // Small delay to show loading state
    }

    setFormLoading(loading) {
        if (!this.form) return;
        
        const submitBtn = this.form.querySelector('button[type="submit"]');
        const formElements = this.form.querySelectorAll('input, textarea, select, button');
        
        if (loading) {
            // Add loading class to form inputs
            formElements.forEach(element => {
                if (element.type !== 'submit') {
                    element.classList.add('loading');
                }
                element.disabled = true;
            });
            
            // Update submit button
            if (submitBtn) {
                submitBtn.innerHTML = '<span class="btn-icon">⏳</span>Creating Project...';
                submitBtn.classList.add('loading');
            }
            
            // Show loading message
            this.showFormMessage('Creating your project...', 'info');
        } else {
            // Remove loading class from form inputs
            formElements.forEach(element => {
                element.classList.remove('loading');
                element.disabled = false;
            });
            
            // Reset submit button
            if (submitBtn) {
                submitBtn.innerHTML = '<span class="btn-icon">🚀</span>Create Project';
                submitBtn.classList.remove('loading');
            }
        }
    }

    showFormMessage(message, type = 'info') {
        const messageContainer = document.getElementById('project-form-message');
        if (!messageContainer) return;
        
        const icons = {
            success: '✅',
            error: '❌',
            info: 'ℹ️'
        };
        
        messageContainer.innerHTML = `
            <span class="message-icon">${icons[type] || icons.info}</span>
            ${message}
        `;
        messageContainer.className = `message ${type} show`;
        messageContainer.style.display = 'flex';
        
        // Auto-hide success and info messages after 3 seconds
        if (type === 'success' || type === 'info') {
            setTimeout(() => {
                this.hideFormMessage();
            }, 3000);
        }
    }

    hideFormMessage() {
        const messageContainer = document.getElementById('project-form-message');
        if (!messageContainer) return;
        
        messageContainer.classList.remove('show');
        setTimeout(() => {
            messageContainer.style.display = 'none';
        }, 300);
    }

    showErrorMessage(message) {
        // Create error notification
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #dc2626;
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 0.5rem;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            z-index: 1001;
            font-weight: 500;
            max-width: 400px;
            animation: slideInRight 0.3s ease-out;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Remove after 5 seconds
        setTimeout(() => {
            notification.style.animation = 'slideInRight 0.3s ease-out reverse';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 5000);
    }

    validateProjectData(data) {
        const errors = [];
        
        if (!data.title || data.title.length < 3) {
            errors.push('• Project title must be at least 3 characters long');
        }
        
        if (!data.description || data.description.length < 20) {
            errors.push('• Project description must be at least 20 characters long');
        }
        
        if (!data.requiredSkills || data.requiredSkills.length === 0) {
            errors.push('• At least one required skill must be specified');
        }
        
        if (!data.teamSize) {
            errors.push('• Team size must be selected');
        }
        
        if (!data.contactEmail || !this.isValidEmail(data.contactEmail)) {
            errors.push('• Valid contact email is required');
        }
        
        return errors;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    showSuccessMessage(message) {
        // Create a simple success notification
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--secondary);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 0.5rem;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            z-index: 1001;
            font-weight: 500;
            animation: slideInRight 0.3s ease-out;
        `;
        notification.textContent = message;
        
        // Add animation keyframes if not already added
        if (!document.querySelector('#success-animation-styles')) {
            const style = document.createElement('style');
            style.id = 'success-animation-styles';
            style.textContent = `
                @keyframes slideInRight {
                    from {
                        opacity: 0;
                        transform: translateX(100%);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideInRight 0.3s ease-out reverse';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Public method to refresh projects (useful for external calls)
    refresh() {
        this.loadData();
        this.renderProjects();
    }
}

// Initialize projects manager
let projectsManager = null;

function initializeProjectsManager() {
    if (!projectsManager) {
        projectsManager = new ProjectsManager();
    }
    return projectsManager;
}

// Add projects initialization to the router
const originalProjectsRoute = router.routes.projects;
router.routes.projects = function() {
    // Call original route handler (just shows the page)
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.remove('active'));
    
    const targetPage = document.getElementById('projects');
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    // Initialize projects manager
    initializeProjectsManager();
    projectsManager.init();
};
// 
===== CONTACT PAGE FUNCTIONALITY =====

class ContactManager {
    constructor() {
        this.contacts = [];
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        
        console.log('Initializing Contact Manager');
        
        // Load data
        this.loadContacts();
        
        // Render contacts
        this.renderContacts();
        
        this.initialized = true;
        console.log('Contact Manager initialized successfully');
    }

    loadContacts() {
        try {
            this.contacts = storageManager.loadContacts();
            console.log('Loaded contacts:', this.contacts.length);
        } catch (error) {
            console.error('Error loading contacts:', error);
            this.contacts = [];
        }
    }

    renderContacts() {
        try {
            // Group contacts by role
            const leaders = this.contacts.filter(contact => contact.role === 'leader');
            const coLeaders = this.contacts.filter(contact => contact.role === 'co-leader');
            const coordinators = this.contacts.filter(contact => contact.role === 'coordinator');

            // Render each group
            this.renderContactGroup('leader-grid', leaders);
            this.renderContactGroup('co-leaders-grid', coLeaders);
            this.renderContactGroup('coordinators-grid', coordinators);

        } catch (error) {
            console.error('Error rendering contacts:', error);
            this.showErrorState();
        }
    }

    renderContactGroup(containerId, contacts) {
        const container = document.getElementById(containerId);
        if (!container) {
            console.error(`Container not found: ${containerId}`);
            return;
        }

        if (contacts.length === 0) {
            container.innerHTML = this.getEmptyStateHTML();
            return;
        }

        container.innerHTML = contacts.map(contact => this.createContactCardHTML(contact)).join('');
    }

    createContactCardHTML(contact) {
        const initials = this.getInitials(contact.name);
        const photoHTML = contact.photo && contact.photo !== '' 
            ? `<img src="${contact.photo}" alt="${contact.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">`
            : '';
        
        return `
            <div class="contact-card ${contact.role}">
                <div class="contact-header">
                    <div class="contact-photo">
                        ${photoHTML}
                        <span style="${photoHTML ? 'display: none;' : ''}">${initials}</span>
                    </div>
                    <div class="contact-info">
                        <h4 class="contact-name">${this.escapeHtml(contact.name)}</h4>
                        <p class="contact-role">${this.formatRole(contact.role)}</p>
                        <p class="contact-specialty">${this.escapeHtml(contact.specialty)}</p>
                    </div>
                </div>
                
                <div class="contact-details">
                    <p class="contact-bio">${this.escapeHtml(contact.bio)}</p>
                </div>
                
                <div class="contact-actions">
                    <a href="mailto:${contact.email}" class="contact-action primary">
                        <span class="contact-action-icon">📧</span>
                        Email
                    </a>
                    <a href="#" onclick="this.copyEmailToClipboard('${contact.email}')" class="contact-action secondary">
                        <span class="contact-action-icon">📋</span>
                        Copy Email
                    </a>
                </div>
            </div>
        `;
    }

    getInitials(name) {
        return name
            .split(' ')
            .map(word => word.charAt(0))
            .join('')
            .toUpperCase()
            .substring(0, 2);
    }

    formatRole(role) {
        switch (role) {
            case 'leader':
                return 'Club Leader';
            case 'co-leader':
                return 'Co-Leader';
            case 'coordinator':
                return 'Coordinator';
            default:
                return role.charAt(0).toUpperCase() + role.slice(1);
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    getEmptyStateHTML() {
        return `
            <div class="contact-empty">
                <div class="empty-icon">👥</div>
                <h4 class="empty-title">No Contacts Available</h4>
                <p class="empty-message">
                    Contact information will be available soon.
                </p>
            </div>
        `;
    }

    showErrorState() {
        const containers = ['leader-grid', 'co-leaders-grid', 'coordinators-grid'];
        containers.forEach(containerId => {
            const container = document.getElementById(containerId);
            if (container) {
                container.innerHTML = `
                    <div class="contact-error">
                        <div class="error-icon">⚠️</div>
                        <h4 class="error-title">Error Loading Contacts</h4>
                        <p class="error-message">
                            Unable to load contact information. Please try refreshing the page.
                        </p>
                    </div>
                `;
            }
        });
    }

    copyEmailToClipboard(email) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(email).then(() => {
                this.showCopyFeedback('Email copied to clipboard!');
            }).catch(err => {
                console.error('Failed to copy email:', err);
                this.fallbackCopyEmail(email);
            });
        } else {
            this.fallbackCopyEmail(email);
        }
    }

    fallbackCopyEmail(email) {
        // Fallback method for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = email;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        try {
            document.execCommand('copy');
            this.showCopyFeedback('Email copied to clipboard!');
        } catch (err) {
            console.error('Fallback copy failed:', err);
            this.showCopyFeedback('Unable to copy email. Please copy manually: ' + email);
        }
        
        document.body.removeChild(textArea);
    }

    showCopyFeedback(message) {
        // Create a temporary notification
        const notification = document.createElement('div');
        notification.className = 'copy-notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--primary);
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            z-index: 1000;
            font-size: 14px;
            font-weight: 500;
            animation: slideInRight 0.3s ease-out;
        `;

        document.body.appendChild(notification);

        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-in';
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    refresh() {
        this.loadContacts();
        this.renderContacts();
    }
}

// Initialize contact manager
let contactManager = null;

function initializeContactManager() {
    if (!contactManager) {
        contactManager = new ContactManager();
    }
}

// Add contact route to router
const originalContactRoute = router.routes.contact;
router.routes.contact = function() {
    if (originalContactRoute) {
        originalContactRoute.call(router);
    }
    initializeContactManager();
    contactManager.init();
};

// Add copy email function to global scope for onclick handlers
window.copyEmailToClipboard = function(email) {
    if (contactManager) {
        contactManager.copyEmailToClipboard(email);
    }
};

// Add CSS animations for notifications
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(notificationStyles);// Perfo
rmance monitoring and optimization
class PerformanceMonitor {
    constructor() {
        this.metrics = new Map();
        this.observers = new Map();
        this.isEnabled = true;
    }
    
    // Start performance measurement
    start(name) {
        if (!this.isEnabled) return;
        this.metrics.set(name, performance.now());
    }
    
    // End performance measurement and log result
    end(name) {
        if (!this.isEnabled) return;
        const startTime = this.metrics.get(name);
        if (startTime) {
            const duration = performance.now() - startTime;
            console.log(`Performance: ${name} took ${duration.toFixed(2)}ms`);
            this.metrics.delete(name);
            return duration;
        }
    }
    
    // Monitor DOM mutations for performance impact
    observeDOM() {
        if (!window.MutationObserver) return;
        
        const observer = new MutationObserver((mutations) => {
            const mutationCount = mutations.length;
            if (mutationCount > 10) {
                console.warn(`High DOM mutation count: ${mutationCount} mutations detected`);
            }
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true
        });
        
        this.observers.set('dom', observer);
    }
    
    // Monitor memory usage
    checkMemoryUsage() {
        if (performance.memory) {
            const memory = performance.memory;
            const used = Math.round(memory.usedJSHeapSize / 1048576);
            const total = Math.round(memory.totalJSHeapSize / 1048576);
            const limit = Math.round(memory.jsHeapSizeLimit / 1048576);
            
            console.log(`Memory usage: ${used}MB / ${total}MB (limit: ${limit}MB)`);
            
            // Warn if memory usage is high
            if (used / limit > 0.8) {
                console.warn('High memory usage detected. Consider optimizing.');
            }
        }
    }
    
    // Optimize images by lazy loading
    optimizeImages() {
        const images = document.querySelectorAll('img:not([data-optimized])');
        images.forEach(img => {
            // Add loading attribute for native lazy loading
            if ('loading' in HTMLImageElement.prototype) {
                img.loading = 'lazy';
            }
            
            // Mark as optimized
            img.setAttribute('data-optimized', 'true');
            
            // Add error handling
            img.addEventListener('error', () => {
                console.warn('Image failed to load:', img.src);
                img.style.display = 'none';
            });
        });
    }
    
    // Clean up unused event listeners
    cleanupEventListeners() {
        // Remove listeners from elements that are no longer in the DOM
        const elements = document.querySelectorAll('[data-has-listeners]');
        elements.forEach(element => {
            if (!document.contains(element)) {
                // Element is no longer in DOM, cleanup would happen automatically
                console.log('Cleaned up listeners for removed element');
            }
        });
    }
    
    // Optimize local storage usage
    optimizeStorage() {
        try {
            const storageSize = storageManager.getStorageSize();
            const maxSize = 5 * 1024 * 1024; // 5MB limit
            
            if (storageSize > maxSize * 0.8) {
                console.warn('Local storage usage is high. Consider cleaning up old data.');
            }
            
            console.log(`Storage usage: ${Math.round(storageSize / 1024)}KB`);
        } catch (error) {
            console.error('Error checking storage usage:', error);
        }
    }
    
    // Run comprehensive performance check
    runPerformanceCheck() {
        console.group('Performance Check');
        this.checkMemoryUsage();
        this.optimizeImages();
        this.optimizeStorage();
        this.cleanupEventListeners();
        console.groupEnd();
    }
    
    // Enable/disable performance monitoring
    toggle(enabled) {
        this.isEnabled = enabled;
        if (enabled) {
            this.observeDOM();
        } else {
            this.observers.forEach(observer => observer.disconnect());
            this.observers.clear();
        }
    }
}

// Initialize performance monitor
const performanceMonitor = new PerformanceMonitor();

// Optimize application startup
function optimizeAppStartup() {
    // Defer non-critical initializations
    setTimeout(() => {
        performanceMonitor.observeDOM();
        performanceMonitor.optimizeImages();
    }, 1000);
    
    // Run performance check periodically
    setInterval(() => {
        performanceMonitor.runPerformanceCheck();
    }, 60000); // Every minute
}

// Add final polish and consistency improvements
class UIPolish {
    static addLoadingStates() {
        // Add loading states to buttons
        const buttons = document.querySelectorAll('.btn');
        buttons.forEach(btn => {
            btn.addEventListener('click', function() {
                if (!this.disabled) {
                    this.classList.add('loading');
                    setTimeout(() => {
                        this.classList.remove('loading');
                    }, 1000);
                }
            });
        });
    }
    
    static improveAccessibility() {
        // Add ARIA labels where missing
        const buttons = document.querySelectorAll('button:not([aria-label]):not([aria-labelledby])');
        buttons.forEach(btn => {
            const text = btn.textContent.trim();
            if (text) {
                btn.setAttribute('aria-label', text);
            }
        });
        
        // Improve focus management
        const focusableElements = document.querySelectorAll(
            'a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        focusableElements.forEach(element => {
            element.addEventListener('focus', function() {
                this.classList.add('focused');
            });
            
            element.addEventListener('blur', function() {
                this.classList.remove('focused');
            });
        });
    }
    
    static addSmoothScrolling() {
        // Add smooth scrolling to anchor links
        const anchorLinks = document.querySelectorAll('a[href^="#"]');
        anchorLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }
    
    static addTooltips() {
        // Add tooltips for elements with title attributes
        const elementsWithTitles = document.querySelectorAll('[title]');
        elementsWithTitles.forEach(element => {
            const title = element.getAttribute('title');
            element.setAttribute('data-tooltip', title);
            element.removeAttribute('title'); // Remove to prevent default tooltip
        });
    }
    
    static improveFormValidation() {
        // Add real-time validation feedback
        const inputs = document.querySelectorAll('input, textarea, select');
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                this.classList.add('touched');
                if (this.checkValidity()) {
                    this.classList.add('valid');
                    this.classList.remove('invalid');
                } else {
                    this.classList.add('invalid');
                    this.classList.remove('valid');
                }
            });
            
            input.addEventListener('input', function() {
                if (this.classList.contains('touched')) {
                    if (this.checkValidity()) {
                        this.classList.add('valid');
                        this.classList.remove('invalid');
                    } else {
                        this.classList.add('invalid');
                        this.classList.remove('valid');
                    }
                }
            });
        });
    }
    
    static addAnimationPreferences() {
        // Respect user's animation preferences
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            document.body.classList.add('no-animations');
        }
        
        // Listen for changes in animation preference
        if (window.matchMedia) {
            const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
            mediaQuery.addListener((mq) => {
                if (mq.matches) {
                    document.body.classList.add('no-animations');
                } else {
                    document.body.classList.remove('no-animations');
                }
            });
        }
    }
    
    static initializeAll() {
        this.addLoadingStates();
        this.improveAccessibility();
        this.addSmoothScrolling();
        this.addTooltips();
        this.improveFormValidation();
        this.addAnimationPreferences();
    }
}

// Enhanced initialization with performance optimization
document.addEventListener('DOMContentLoaded', function() {
    performanceMonitor.start('app-initialization');
    
    try {
        // Initialize core functionality
        init();
        
        // Initialize UI polish
        UIPolish.initializeAll();
        
        // Optimize app startup
        optimizeAppStartup();
        
        console.log('Coding Club Website initialized successfully');
        
    } catch (error) {
        console.error('Error during initialization:', error);
    } finally {
        performanceMonitor.end('app-initialization');
    }
});

// Add error boundary for better error handling
window.addEventListener('error', function(event) {
    console.error('Global error caught:', event.error);
    
    // Show user-friendly error message
    const errorMessage = document.createElement('div');
    errorMessage.className = 'error-toast';
    errorMessage.textContent = 'Something went wrong. Please refresh the page.';
    errorMessage.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #dc2626;
        color: white;
        padding: 1rem;
        border-radius: 0.5rem;
        z-index: 10000;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    `;
    
    document.body.appendChild(errorMessage);
    
    setTimeout(() => {
        errorMessage.remove();
    }, 5000);
});

// Add unhandled promise rejection handler
window.addEventListener('unhandledrejection', function(event) {
    console.error('Unhandled promise rejection:', event.reason);
    event.preventDefault(); // Prevent the default browser behavior
});// 
Fallback initialization for navigation if DOM is already loaded
if (document.readyState === 'loading') {
    // DOM is still loading, wait for DOMContentLoaded
    console.log('DOM is loading, waiting for DOMContentLoaded event');
} else {
    // DOM is already loaded, initialize immediately
    console.log('DOM already loaded, initializing immediately');
    setTimeout(() => {
        if (typeof init === 'function') {
            init();
        }
    }, 100);
}

// Additional navigation fix for immediate availability
window.addEventListener('load', function() {
    // Ensure navigation is working after everything is loaded
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    
    if (navToggle && navMenu) {
        console.log('Navigation elements found on window load');
        
        // Ensure the toggle button works
        if (!navToggle.hasAttribute('data-initialized')) {
            navToggle.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                console.log('Navigation toggle clicked (fallback handler)');
                toggleMobileMenu();
            });
            navToggle.setAttribute('data-initialized', 'true');
        }
    } else {
        console.error('Navigation elements not found on window load');
    }
});// =
==== SIDEBAR FUNCTIONALITY =====

class SidebarManager {
    constructor() {
        this.sidebar = null;
        this.sidebarToggle = null;
        this.sidebarOverlay = null;
        this.isCollapsed = false;
        this.isMobile = window.innerWidth <= 1024;
        this.init();
    }
    
    init() {
        this.sidebar = document.querySelector('.sidebar');
        this.sidebarToggle = document.querySelector('.sidebar-toggle');
        
        if (!this.sidebar) {
            console.warn('Sidebar not found');
            return;
        }
        
        // Create mobile overlay
        this.createMobileOverlay();
        
        // Create mobile menu button
        this.createMobileMenuButton();
        
        // Bind events
        this.bindEvents();
        
        // Set initial state
        this.handleResize();
        
        // Add tooltips for collapsed state
        this.addTooltips();
        
        // Restore saved state
        this.restoreSavedState();
        
        console.log('Sidebar manager initialized successfully');
    }
    
    restoreSavedState() {
        if (!this.isMobile) {
            const savedState = localStorage.getItem('sidebar-collapsed');
            if (savedState === 'true') {
                this.isCollapsed = true;
                this.sidebar.classList.add('collapsed');
            }
        }
    }
    
    createMobileOverlay() {
        this.sidebarOverlay = document.createElement('div');
        this.sidebarOverlay.className = 'sidebar-overlay';
        document.body.appendChild(this.sidebarOverlay);
    }
    
    createMobileMenuButton() {
        const existingBtn = document.querySelector('.mobile-menu-btn');
        if (existingBtn) return;
        
        const mobileBtn = document.createElement('button');
        mobileBtn.className = 'mobile-menu-btn';
        mobileBtn.innerHTML = '☰';
        mobileBtn.setAttribute('aria-label', 'Toggle mobile menu');
        mobileBtn.style.display = this.isMobile ? 'flex' : 'none';
        document.body.appendChild(mobileBtn);
        
        mobileBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.toggleMobile();
        });
        
        console.log('Mobile menu button created');
    }
    
    bindEvents() {
        // Sidebar toggle button
        if (this.sidebarToggle) {
            this.sidebarToggle.addEventListener('click', () => {
                this.toggle();
            });
        }
        
        // Overlay click to close
        if (this.sidebarOverlay) {
            this.sidebarOverlay.addEventListener('click', () => {
                this.closeMobile();
            });
        }
        
        // Window resize
        window.addEventListener('resize', PerformanceUtils.debounce(() => {
            this.handleResize();
        }, 250));
        
        // Escape key to close mobile menu
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isMobile && this.sidebar.classList.contains('mobile-open')) {
                this.closeMobile();
            }
        });
    }
    
    addTooltips() {
        const sidebarLinks = document.querySelectorAll('.sidebar-link');
        sidebarLinks.forEach(link => {
            const text = link.querySelector('.sidebar-text');
            if (text) {
                link.setAttribute('data-tooltip', text.textContent.trim());
            }
        });
    }
    
    toggle() {
        if (this.isMobile) {
            this.toggleMobile();
        } else {
            this.toggleCollapse();
        }
    }
    
    toggleCollapse() {
        this.isCollapsed = !this.isCollapsed;
        this.sidebar.classList.toggle('collapsed', this.isCollapsed);
        
        // Save state
        localStorage.setItem('sidebar-collapsed', this.isCollapsed.toString());
        
        console.log('Sidebar collapsed:', this.isCollapsed);
    }
    
    toggleMobile() {
        const isOpen = this.sidebar.classList.contains('mobile-open');
        
        if (isOpen) {
            this.closeMobile();
        } else {
            this.openMobile();
        }
    }
    
    openMobile() {
        this.sidebar.classList.add('mobile-open');
        this.sidebarOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        console.log('Mobile sidebar opened');
    }
    
    closeMobile() {
        this.sidebar.classList.remove('mobile-open');
        this.sidebarOverlay.classList.remove('active');
        document.body.style.overflow = '';
        
        console.log('Mobile sidebar closed');
    }
    
    handleResize() {
        const wasMobile = this.isMobile;
        this.isMobile = window.innerWidth <= 1024;
        
        if (wasMobile !== this.isMobile) {
            // Reset states when switching between mobile/desktop
            this.sidebar.classList.remove('mobile-open');
            this.sidebarOverlay.classList.remove('active');
            document.body.style.overflow = '';
            
            if (!this.isMobile) {
                // Restore collapsed state on desktop
                const savedState = localStorage.getItem('sidebar-collapsed');
                if (savedState === 'true') {
                    this.isCollapsed = true;
                    this.sidebar.classList.add('collapsed');
                } else {
                    this.isCollapsed = false;
                    this.sidebar.classList.remove('collapsed');
                }
            } else {
                // Remove collapsed state on mobile
                this.sidebar.classList.remove('collapsed');
                this.isCollapsed = false;
            }
        }
        
        // Update mobile menu button visibility
        const mobileBtn = document.querySelector('.mobile-menu-btn');
        if (mobileBtn) {
            mobileBtn.style.display = this.isMobile ? 'flex' : 'none';
        }
        
        // Update sidebar toggle button visibility
        if (this.sidebarToggle) {
            this.sidebarToggle.style.display = this.isMobile ? 'none' : 'flex';
        }
        
        console.log('Resize handled - Mobile:', this.isMobile, 'Collapsed:', this.isCollapsed);
    }
    
    // Public methods for external use
    collapse() {
        if (!this.isMobile && !this.isCollapsed) {
            this.toggleCollapse();
        }
    }
    
    expand() {
        if (!this.isMobile && this.isCollapsed) {
            this.toggleCollapse();
        }
    }
    
    isOpen() {
        return this.isMobile ? 
            this.sidebar.classList.contains('mobile-open') : 
            !this.isCollapsed;
    }
}

// Initialize sidebar manager
let sidebarManager;

// Enhanced initialization for sidebar layout
document.addEventListener('DOMContentLoaded', function() {
    performanceMonitor.start('app-initialization');
    
    try {
        // Initialize core functionality first
        init();
        
        // Check if we're using sidebar layout and initialize sidebar
        if (document.body.classList.contains('sidebar-layout')) {
            // Small delay to ensure DOM is fully ready
            setTimeout(() => {
                sidebarManager = new SidebarManager();
            }, 100);
        }
        
        // Initialize UI polish
        UIPolish.initializeAll();
        
        // Optimize app startup
        optimizeAppStartup();
        
        console.log('Coding Club Website initialized successfully');
        
    } catch (error) {
        console.error('Error during initialization:', error);
    } finally {
        performanceMonitor.end('app-initialization');
    }
});

// Update navigation setup for sidebar layout
function setupSidebarNavigation() {
    const sidebarLinks = document.querySelectorAll('.sidebar-link');
    console.log(`Found ${sidebarLinks.length} sidebar links`);
    
    sidebarLinks.forEach((link, index) => {
        const href = link.getAttribute('href');
        console.log(`Setting up sidebar link ${index}: ${href}`);
        
        // Add click event listener for navigation
        link.addEventListener('click', function(e) {
            // Allow normal navigation for different pages
            console.log(`Sidebar navigation clicked: ${href}`);
            
            // Close mobile menu if open
            if (sidebarManager && sidebarManager.isMobile) {
                sidebarManager.closeMobile();
            }
        });
        
        // Handle keyboard navigation
        link.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });
    });
    
    console.log('Sidebar navigation setup completed');
}

// Update the main init function to include sidebar setup
const originalInit = init;
function init() {
    console.log('Initializing Coding Club Website...');
    
    // Initialize mock data
    MockDataGenerator.initializeMockData();
    
    // Set up navigation (original or sidebar)
    if (document.body.classList.contains('sidebar-layout')) {
        setupSidebarNavigation();
    } else {
        setupNavigation();
        setupMobileNavigation();
    }
    
    // Initialize router (only for single-page layout)
    if (!document.body.classList.contains('sidebar-layout')) {
        router.init();
    }
    
    console.log('Initialization complete');
}/
/ Fallback sidebar initialization
window.addEventListener('load', function() {
    // Double-check sidebar initialization
    if (document.body.classList.contains('sidebar-layout') && !sidebarManager) {
        console.log('Fallback sidebar initialization');
        sidebarManager = new SidebarManager();
    }
    
    // Ensure mobile menu button is properly positioned
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    if (mobileBtn && window.innerWidth <= 1024) {
        mobileBtn.style.display = 'flex';
    }
});

// Additional navigation fixes
function fixSidebarNavigation() {
    const sidebarLinks = document.querySelectorAll('.sidebar-link');
    
    sidebarLinks.forEach(link => {
        // Ensure proper active state
        const href = link.getAttribute('href');
        const currentPage = window.location.pathname.split('/').pop();
        
        if (href === currentPage || (currentPage === '' && href === 'dashboard.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
        
        // Add smooth hover effects
        link.addEventListener('mouseenter', function() {
            if (!this.classList.contains('active')) {
                this.style.transform = 'translateX(5px)';
            }
        });
        
        link.addEventListener('mouseleave', function() {
            this.style.transform = '';
        });
    });
}

// Run navigation fixes after DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(fixSidebarNavigation, 200);
});// 
Dashboard Manager - Enhanced
const dashboardManager = {
    init: function() {
        this.initializeUserData();
        this.initializeChallenges();
        this.initializeRankDisplay();
        this.bindEvents();
    },

    initializeUserData: function() {
        // Initialize user profile data
        const userData = {
            name: 'Alice Johnson',
            email: 'alice.johnson@university.edu',
            points: 2450,
            level: 'Expert',
            achievements: 12,
            memberSince: 'September 2023',
            rank: 1
        };

        // Update profile display
        this.updateProfileDisplay(userData);
    },

    updateProfileDisplay: function(userData) {
        const elements = {
            'user-name': userData.name,
            'user-email': userData.email,
            'user-points': userData.points.toLocaleString(),
            'user-level': userData.level,
            'user-achievements-count': userData.achievements,
            'member-since': userData.memberSince,
            'user-initials': this.getInitials(userData.name)
        };

        Object.keys(elements).forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = elements[id];
            }
        });

        // Update progress bar
        this.updateProgressBar();
    },

    getInitials: function(name) {
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    },

    updateProgressBar: function() {
        const progressFill = document.getElementById('progress-fill');
        const progressText = document.getElementById('progress-text');
        
        if (progressFill && progressText) {
            const currentProgress = 150;
            const maxProgress = 300;
            const percentage = (currentProgress / maxProgress) * 100;
            
            progressFill.style.width = percentage + '%';
            progressText.textContent = `${currentProgress}/${maxProgress}`;
        }
    },

    initializeChallenges: function() {
        const challenges = [
            {
                name: '30-Day Coding Streak',
                progress: 22,
                total: 30,
                icon: '🏃‍♂️'
            },
            {
                name: 'Event Participation Master',
                progress: 9,
                total: 10,
                icon: '🎯'
            }
        ];

        this.updateChallengesDisplay(challenges);
    },

    updateChallengesDisplay: function(challenges) {
        const challengesList = document.querySelector('.challenges-list');
        if (!challengesList) return;

        challengesList.innerHTML = '';
        challenges.forEach(challenge => {
            const percentage = (challenge.progress / challenge.total) * 100;
            const challengeElement = document.createElement('div');
            challengeElement.className = 'challenge-item';
            challengeElement.innerHTML = `
                <div class="challenge-icon">${challenge.icon}</div>
                <div class="challenge-info">
                    <div class="challenge-name">${challenge.name}</div>
                    <div class="challenge-progress">
                        <div class="progress-bar-small">
                            <div class="progress-fill-small" style="width: ${percentage}%"></div>
                        </div>
                        <span class="progress-text-small">${challenge.progress}/${challenge.total} ${challenge.name.includes('Day') ? 'days' : 'events'}</span>
                    </div>
                </div>
            `;
            challengesList.appendChild(challengeElement);
        });
    },

    initializeRankDisplay: function() {
        const rankData = {
            rank: 1,
            pointsAhead: 270
        };

        const rankDescription = document.querySelector('.rank-description');
        const rankAhead = document.querySelector('.rank-ahead');

        if (rankDescription) {
            rankDescription.textContent = `You're currently #${rankData.rank} in the club!`;
        }

        if (rankAhead) {
            rankAhead.textContent = `+${rankData.pointsAhead} points ahead of #2`;
        }
    },

    bindEvents: function() {
        // Add any dashboard-specific event listeners here
        const welcomeButtons = document.querySelectorAll('.welcome-btn');
        welcomeButtons.forEach(button => {
            button.addEventListener('click', function(e) {
                // Add click tracking or analytics here if needed
                console.log('Navigation button clicked:', this.textContent);
            });
        });
    }
};

// Leaderboard Manager - Enhanced
const leaderboardManager = {
    init: function() {
        this.initializeFilters();
        this.bindFilterEvents();
        this.updateMemberCount();
    },

    initializeFilters: function() {
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                this.handleFilterClick(e.target);
            });
        });
    },

    handleFilterClick: function(button) {
        // Remove active class from all buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        // Add active class to clicked button
        button.classList.add('active');

        // Get filter domain
        const domain = button.getAttribute('data-domain');
        this.filterLeaderboard(domain);
    },

    filterLeaderboard: function(domain) {
        const rows = document.querySelectorAll('.leaderboard-row');
        let visibleCount = 0;

        rows.forEach(row => {
            const memberTitle = row.querySelector('.member-title');
            if (!memberTitle) return;

            const title = memberTitle.textContent.toLowerCase();
            let shouldShow = true;

            if (domain !== 'all') {
                shouldShow = this.matchesDomain(title, domain);
            }

            if (shouldShow) {
                row.style.display = '';
                visibleCount++;
            } else {
                row.style.display = 'none';
            }
        });

        this.updateFilteredCount(visibleCount);
    },

    matchesDomain: function(title, domain) {
        const domainMap = {
            'frontend': ['frontend', 'ui/ux'],
            'backend': ['backend'],
            'fullstack': ['full-stack'],
            'mobile': ['mobile'],
            'ai-ml': ['ai/ml', 'data scientist'],
            'blockchain': ['blockchain'],
            'devops': ['devops']
        };

        const keywords = domainMap[domain] || [];
        return keywords.some(keyword => title.includes(keyword));
    },

    updateFilteredCount: function(count) {
        const countElement = document.getElementById('leaderboard-count');
        if (countElement) {
            countElement.textContent = `${count} members`;
        }
    },

    updateMemberCount: function() {
        const totalRows = document.querySelectorAll('.leaderboard-row').length;
        this.updateFilteredCount(totalRows);
    },

    bindFilterEvents: function() {
        // Add keyboard navigation for filters
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach((button, index) => {
            button.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowRight' && index < filterButtons.length - 1) {
                    filterButtons[index + 1].focus();
                } else if (e.key === 'ArrowLeft' && index > 0) {
                    filterButtons[index - 1].focus();
                }
            });
        });
    }
};

// Events Manager - Enhanced
const eventsManager = {
    init: function() {
        this.bindEventActions();
        this.initializeEventCounts();
    },

    bindEventActions: function() {
        const registerButtons = document.querySelectorAll('.event-btn.primary');
        registerButtons.forEach(button => {
            if (button.textContent.includes('Register')) {
                button.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.handleEventRegistration(button);
                });
            }
        });

        const learnMoreButtons = document.querySelectorAll('.event-btn.secondary');
        learnMoreButtons.forEach(button => {
            if (button.textContent.includes('Learn More')) {
                button.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.showEventDetails(button);
                });
            }
        });
    },

    handleEventRegistration: function(button) {
        const eventCard = button.closest('.event-card');
        const eventTitle = eventCard.querySelector('.event-title').textContent;
        
        // Simulate registration
        button.textContent = 'Registered ✓';
        button.classList.remove('primary');
        button.classList.add('success');
        button.disabled = true;

        // Update participant count
        const participantSpan = eventCard.querySelector('.event-participants');
        if (participantSpan) {
            const text = participantSpan.textContent;
            const match = text.match(/(\d+)\/(\d+)/);
            if (match) {
                const current = parseInt(match[1]) + 1;
                const max = parseInt(match[2]);
                participantSpan.textContent = `${current}/${max} registered`;
            }
        }

        console.log(`Registered for event: ${eventTitle}`);
    },

    showEventDetails: function(button) {
        const eventCard = button.closest('.event-card');
        const eventTitle = eventCard.querySelector('.event-title').textContent;
        
        alert(`Event Details for: ${eventTitle}\n\nMore detailed information would be shown in a modal or separate page.`);
    },

    initializeEventCounts: function() {
        const upcomingEvents = document.querySelectorAll('#upcoming-events-grid .event-card').length;
        const pastEvents = document.querySelectorAll('#past-events-grid .event-card').length;

        const upcomingCountEl = document.getElementById('upcoming-events-count');
        const pastCountEl = document.getElementById('past-events-count');

        if (upcomingCountEl) {
            upcomingCountEl.textContent = `${upcomingEvents} events`;
        }
        if (pastCountEl) {
            pastCountEl.textContent = `${pastEvents} events`;
        }
    }
};

// Projects Manager - Enhanced
const projectsManager = {
    init: function() {
        this.bindProjectActions();
        this.initializeModal();
        this.updateProjectCount();
    },

    bindProjectActions: function() {
        const joinButtons = document.querySelectorAll('.project-btn.primary');
        joinButtons.forEach(button => {
            if (button.textContent.includes('Join')) {
                button.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.handleProjectJoin(button);
                });
            }
        });

        const contactButtons = document.querySelectorAll('.project-btn.secondary');
        contactButtons.forEach(button => {
            if (button.textContent.includes('Contact')) {
                button.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.handleProjectContact(button);
                });
            }
        });
    },

    handleProjectJoin: function(button) {
        const projectCard = button.closest('.project-card');
        const projectTitle = projectCard.querySelector('.project-title').textContent;
        const projectAuthor = projectCard.querySelector('.project-author').textContent;

        button.textContent = 'Joined ✓';
        button.classList.add('success');
        button.disabled = true;

        console.log(`Joined project: ${projectTitle} by ${projectAuthor}`);
    },

    handleProjectContact: function(button) {
        const projectCard = button.closest('.project-card');
        const projectTitle = projectCard.querySelector('.project-title').textContent;
        const projectAuthor = projectCard.querySelector('.project-author').textContent.replace('by ', '');

        alert(`Contact ${projectAuthor} about "${projectTitle}"\n\nEmail: ${projectAuthor.toLowerCase().replace(' ', '.')}@university.edu`);
    },

    initializeModal: function() {
        const createBtn = document.getElementById('create-project-btn');
        const modal = document.getElementById('project-modal');
        const closeBtn = document.getElementById('modal-close');
        const cancelBtn = document.getElementById('cancel-project');
        const overlay = document.getElementById('modal-overlay');

        if (createBtn && modal) {
            createBtn.addEventListener('click', () => {
                modal.style.display = 'flex';
                document.body.style.overflow = 'hidden';
            });
        }

        const closeModal = () => {
            if (modal) {
                modal.style.display = 'none';
                document.body.style.overflow = '';
            }
        };

        if (closeBtn) closeBtn.addEventListener('click', closeModal);
        if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
        if (overlay) overlay.addEventListener('click', closeModal);

        // Handle form submission
        const form = document.getElementById('project-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleProjectSubmission(form);
            });
        }
    },

    handleProjectSubmission: function(form) {
        const formData = new FormData(form);
        const projectData = {
            title: formData.get('project-title') || document.getElementById('project-title').value,
            description: formData.get('project-description') || document.getElementById('project-description').value,
            skills: formData.get('project-skills') || document.getElementById('project-skills').value,
            teamSize: formData.get('team-size') || document.getElementById('team-size').value,
            email: formData.get('contact-email') || document.getElementById('contact-email').value,
            discord: formData.get('contact-discord') || document.getElementById('contact-discord').value
        };

        console.log('New project submitted:', projectData);
        
        // Close modal
        const modal = document.getElementById('project-modal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = '';
        }

        // Reset form
        form.reset();

        alert('Project created successfully! It will be reviewed and published soon.');
    },

    updateProjectCount: function() {
        const projectCards = document.querySelectorAll('.project-card').length;
        const countElement = document.getElementById('projects-count');
        if (countElement) {
            countElement.textContent = `${projectCards} projects`;
        }
    }
};

// Contact Manager
const contactManager = {
    init: function() {
        this.bindContactActions();
        this.initializeTooltips();
    },

    bindContactActions: function() {
        const emailLinks = document.querySelectorAll('.contact-method.email');
        emailLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                console.log('Email clicked:', link.href);
            });
        });

        const linkedinLinks = document.querySelectorAll('.contact-method.linkedin');
        linkedinLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                console.log('LinkedIn clicked:', link.href);
            });
        });
    },

    initializeTooltips: function() {
        const phoneElements = document.querySelectorAll('.contact-method.phone');
        phoneElements.forEach(element => {
            element.addEventListener('click', () => {
                const phoneNumber = element.querySelector('.method-text').textContent;
                if (navigator.clipboard) {
                    navigator.clipboard.writeText(phoneNumber).then(() => {
                        this.showTooltip(element, 'Phone number copied!');
                    });
                }
            });
        });
    },

    showTooltip: function(element, message) {
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.textContent = message;
        tooltip.style.cssText = `
            position: absolute;
            background: #333;
            color: white;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
            z-index: 1000;
            pointer-events: none;
        `;

        element.style.position = 'relative';
        element.appendChild(tooltip);

        setTimeout(() => {
            if (tooltip.parentNode) {
                tooltip.parentNode.removeChild(tooltip);
            }
        }, 2000);
    }
};

// Sidebar functionality
const sidebarManager = {
    init: function() {
        this.bindToggleEvents();
        this.bindMobileEvents();
        this.initializeActiveState();
    },

    bindToggleEvents: function() {
        const toggleBtn = document.getElementById('sidebar-toggle');
        const sidebar = document.querySelector('.sidebar');

        if (toggleBtn && sidebar) {
            toggleBtn.addEventListener('click', () => {
                sidebar.classList.toggle('collapsed');
                this.updateMainContentMargin();
            });
        }
    },

    bindMobileEvents: function() {
        // Handle mobile sidebar overlay
        if (window.innerWidth <= 1024) {
            this.createMobileOverlay();
        }

        window.addEventListener('resize', () => {
            if (window.innerWidth <= 1024) {
                this.createMobileOverlay();
            } else {
                this.removeMobileOverlay();
            }
        });
    },

    createMobileOverlay: function() {
        let overlay = document.querySelector('.sidebar-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'sidebar-overlay';
            document.body.appendChild(overlay);

            overlay.addEventListener('click', () => {
                const sidebar = document.querySelector('.sidebar');
                if (sidebar) {
                    sidebar.classList.remove('mobile-open');
                    overlay.classList.remove('active');
                }
            });
        }
    },

    removeMobileOverlay: function() {
        const overlay = document.querySelector('.sidebar-overlay');
        if (overlay) {
            overlay.remove();
        }
    },

    updateMainContentMargin: function() {
        const sidebar = document.querySelector('.sidebar');
        const mainContent = document.querySelector('.main-content');
        const footer = document.querySelector('.footer');

        if (sidebar && mainContent) {
            const isCollapsed = sidebar.classList.contains('collapsed');
            const marginLeft = isCollapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)';
            const width = isCollapsed ? 'calc(100% - var(--sidebar-collapsed-width))' : 'calc(100% - var(--sidebar-width))';

            mainContent.style.marginLeft = marginLeft;
            mainContent.style.width = width;

            if (footer) {
                footer.style.marginLeft = marginLeft;
                footer.style.width = width;
            }
        }
    },

    initializeActiveState: function() {
        const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';
        const sidebarLinks = document.querySelectorAll('.sidebar-link');

        sidebarLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === currentPage) {
                link.classList.add('active');
            }
        });
    }
};

// Initialize all managers when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize sidebar for all pages
    sidebarManager.init();

    // Initialize page-specific managers
    if (typeof dashboardManager !== 'undefined' && document.querySelector('.dashboard-grid')) {
        dashboardManager.init();
    }

    if (typeof leaderboardManager !== 'undefined' && document.querySelector('.leaderboard-container')) {
        leaderboardManager.init();
    }

    if (typeof eventsManager !== 'undefined' && document.querySelector('.events-section')) {
        eventsManager.init();
    }

    if (typeof projectsManager !== 'undefined' && document.querySelector('.projects-section')) {
        projectsManager.init();
    }

    if (typeof contactManager !== 'undefined' && document.querySelector('.contact-intro')) {
        contactManager.init();
    }
});

// Export managers for global access
window.dashboardManager = dashboardManager;
window.leaderboardManager = leaderboardManager;
window.eventsManager = eventsManager;
window.projectsManager = projectsManager;
window.contactManager = contactManager;
window.sidebarManager = sidebarManager;// E
nhanced Dashboard Animations and Interactions
const enhancedDashboard = {
    init: function() {
        this.animateStatsOnLoad();
        this.addHoverEffects();
        this.animateProgressBars();
        this.addParallaxEffect();
        this.initCountUpAnimations();
    },

    animateStatsOnLoad: function() {
        const statCards = document.querySelectorAll('.stat-card');
        statCards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            
            setTimeout(() => {
                card.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 150);
        });
    },

    addHoverEffects: function() {
        const cards = document.querySelectorAll('.stat-card, .profile-card, .achievements-card');
        cards.forEach(card => {
            card.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-8px) scale(1.02)';
            });
            
            card.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(0) scale(1)';
            });
        });
    },

    animateProgressBars: function() {
        const progressBars = document.querySelectorAll('.progress-fill');
        progressBars.forEach(bar => {
            const width = bar.style.width;
            bar.style.width = '0%';
            
            setTimeout(() => {
                bar.style.transition = 'width 2s cubic-bezier(0.4, 0, 0.2, 1)';
                bar.style.width = width;
            }, 500);
        });
    },

    addParallaxEffect: function() {
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const parallaxElements = document.querySelectorAll('.welcome-section');
            
            parallaxElements.forEach(element => {
                const speed = 0.5;
                element.style.transform = `translateY(${scrolled * speed}px)`;
            });
        });
    },

    initCountUpAnimations: function() {
        const numbers = document.querySelectorAll('.stat-number');
        numbers.forEach(number => {
            const finalValue = parseInt(number.textContent.replace(/,/g, ''));
            if (!isNaN(finalValue)) {
                this.animateNumber(number, 0, finalValue, 2000);
            }
        });
    },

    animateNumber: function(element, start, end, duration) {
        const startTime = performance.now();
        
        const updateNumber = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function for smooth animation
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            const current = Math.floor(start + (end - start) * easeOutQuart);
            
            element.textContent = current.toLocaleString();
            
            if (progress < 1) {
                requestAnimationFrame(updateNumber);
            }
        };
        
        requestAnimationFrame(updateNumber);
    }
};

// Initialize enhanced dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    if (document.querySelector('.dashboard-grid')) {
        setTimeout(() => {
            enhancedDashboard.init();
        }, 100);
    }
});

// Add smooth scrolling for internal links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add loading states for dynamic content
const addLoadingState = (element) => {
    element.classList.add('loading-shimmer');
    setTimeout(() => {
        element.classList.remove('loading-shimmer');
    }, 1000);
};

// Enhanced button interactions
document.querySelectorAll('.welcome-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
        // Create ripple effect
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            left: ${x}px;
            top: ${y}px;
            background: rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            transform: scale(0);
            animation: ripple 0.6s ease-out;
            pointer-events: none;
        `;
        
        this.style.position = 'relative';
        this.style.overflow = 'hidden';
        this.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    });
});

// Add CSS for ripple animation
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(2);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);// Dark M
ode Toggle Functionality
const darkModeManager = {
    init: function() {
        this.themeToggle = document.getElementById('theme-toggle');
        this.body = document.body;
        
        // Load saved theme preference
        this.loadTheme();
        
        // Bind toggle event
        if (this.themeToggle) {
            this.themeToggle.addEventListener('click', () => {
                this.toggleTheme();
            });
        }
        
        // Listen for system theme changes
        this.watchSystemTheme();
    },

    loadTheme: function() {
        const savedTheme = localStorage.getItem('coding-club-theme');
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
            this.enableDarkMode();
        } else {
            this.enableLightMode();
        }
    },

    toggleTheme: function() {
        if (this.body.classList.contains('dark-mode')) {
            this.enableLightMode();
            localStorage.setItem('coding-club-theme', 'light');
        } else {
            this.enableDarkMode();
            localStorage.setItem('coding-club-theme', 'dark');
        }
        
        // Add a subtle animation feedback
        this.animateToggle();
    },

    enableDarkMode: function() {
        this.body.classList.add('dark-mode');
        this.updateToggleState(true);
        
        // Dispatch custom event for other components
        window.dispatchEvent(new CustomEvent('themeChanged', { 
            detail: { theme: 'dark' } 
        }));
    },

    enableLightMode: function() {
        this.body.classList.remove('dark-mode');
        this.updateToggleState(false);
        
        // Dispatch custom event for other components
        window.dispatchEvent(new CustomEvent('themeChanged', { 
            detail: { theme: 'light' } 
        }));
    },

    updateToggleState: function(isDark) {
        if (this.themeToggle) {
            this.themeToggle.setAttribute('aria-pressed', isDark.toString());
            
            // Update accessibility label
            const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';
            this.themeToggle.setAttribute('aria-label', label);
        }
    },

    animateToggle: function() {
        if (this.themeToggle) {
            this.themeToggle.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.themeToggle.style.transform = 'scale(1)';
            }, 150);
        }
        
        // Add a subtle page transition effect
        this.body.style.transition = 'all 0.3s ease';
        setTimeout(() => {
            this.body.style.transition = '';
        }, 300);
    },

    watchSystemTheme: function() {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        
        mediaQuery.addEventListener('change', (e) => {
            // Only auto-switch if user hasn't manually set a preference
            const savedTheme = localStorage.getItem('coding-club-theme');
            if (!savedTheme) {
                if (e.matches) {
                    this.enableDarkMode();
                } else {
                    this.enableLightMode();
                }
            }
        });
    },

    // Method to get current theme
    getCurrentTheme: function() {
        return this.body.classList.contains('dark-mode') ? 'dark' : 'light';
    }
};

// Enhanced Theme Transitions
const themeTransitions = {
    init: function() {
        this.addTransitionStyles();
        this.handleThemeChange();
    },

    addTransitionStyles: function() {
        const style = document.createElement('style');
        style.textContent = `
            /* Smooth theme transitions */
            .theme-transition * {
                transition: 
                    background-color 0.3s cubic-bezier(0.4, 0, 0.2, 1),
                    color 0.3s cubic-bezier(0.4, 0, 0.2, 1),
                    border-color 0.3s cubic-bezier(0.4, 0, 0.2, 1),
                    box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
            }
            
            /* Theme switch animation */
            .theme-switching {
                pointer-events: none;
            }
            
            .theme-switching::before {
                content: '';
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: radial-gradient(circle at center, transparent 0%, rgba(0, 0, 0, 0.1) 100%);
                z-index: 9998;
                opacity: 0;
                animation: themeRipple 0.6s ease-out;
            }
            
            @keyframes themeRipple {
                0% {
                    opacity: 0;
                    transform: scale(0);
                }
                50% {
                    opacity: 1;
                    transform: scale(1);
                }
                100% {
                    opacity: 0;
                    transform: scale(1.2);
                }
            }
        `;
        document.head.appendChild(style);
    },

    handleThemeChange: function() {
        window.addEventListener('themeChanged', (e) => {
            document.body.classList.add('theme-transition', 'theme-switching');
            
            setTimeout(() => {
                document.body.classList.remove('theme-switching');
            }, 600);
            
            setTimeout(() => {
                document.body.classList.remove('theme-transition');
            }, 1000);
        });
    }
};

// Keyboard shortcuts for theme toggle
const themeKeyboardShortcuts = {
    init: function() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + Shift + D to toggle theme
            if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'D') {
                e.preventDefault();
                darkModeManager.toggleTheme();
                
                // Show a brief notification
                this.showThemeNotification();
            }
        });
    },

    showThemeNotification: function() {
        const notification = document.createElement('div');
        const currentTheme = darkModeManager.getCurrentTheme();
        const themeName = currentTheme === 'dark' ? 'Dark Mode' : 'Light Mode';
        
        notification.innerHTML = `
            <div style="
                position: fixed;
                top: 20px;
                right: 20px;
                background: ${currentTheme === 'dark' ? '#1e293b' : '#ffffff'};
                color: ${currentTheme === 'dark' ? '#f8fafc' : '#1e293b'};
                padding: 12px 20px;
                border-radius: 12px;
                box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
                z-index: 10000;
                font-size: 14px;
                font-weight: 500;
                display: flex;
                align-items: center;
                gap: 8px;
                animation: slideInRight 0.3s ease-out;
            ">
                <span>${currentTheme === 'dark' ? '🌙' : '☀️'}</span>
                ${themeName} activated
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-in forwards';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 2000);
        
        // Add animation styles if not already present
        if (!document.querySelector('#theme-notification-styles')) {
            const style = document.createElement('style');
            style.id = 'theme-notification-styles';
            style.textContent = `
                @keyframes slideInRight {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
                
                @keyframes slideOutRight {
                    from {
                        transform: translateX(0);
                        opacity: 1;
                    }
                    to {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }
};

// Initialize dark mode functionality
document.addEventListener('DOMContentLoaded', function() {
    darkModeManager.init();
    themeTransitions.init();
    themeKeyboardShortcuts.init();
});

// Export for global access
window.darkModeManager = darkModeManager;