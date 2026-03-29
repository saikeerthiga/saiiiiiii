// --- Firebase Initialization ---
const firebaseConfig = {
    apiKey: "AIzaSyBELwV1r7mktHJ0Ee3IjhpJvZ-6OeKiFwE",
    authDomain: "portofile-bf038.firebaseapp.com",
    projectId: "portofile-bf038",
    storageBucket: "portofile-bf038.firebasestorage.app",
    messagingSenderId: "152573631025",
    appId: "1:152573631025:web:03e79d7eef6eeb12345310"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

document.addEventListener('DOMContentLoaded', () => {

    // --- Navigation Scroll Effect ---
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // --- Mobile Menu Toggle ---
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const navItems = document.querySelectorAll('.nav-links a');

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('active');
    });

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navLinks.classList.remove('active');
        });
    });

    // --- Scroll Animations (Intersection Observer) ---
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const animatedElements = document.querySelectorAll('.animate');
    animatedElements.forEach(el => observer.observe(el));

    // --- Book Order Form → Save to Firestore only ---
    const contactForm = document.getElementById('contactForm');
    const formSuccess = document.getElementById('formSuccess');

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const name    = document.getElementById('name').value.trim();
            const email   = document.getElementById('email').value.trim();
            const message = document.getElementById('message').value.trim();

            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Booking...';
            submitBtn.disabled = true;

            try {
                await db.collection('clients').add({
                    name,
                    email,
                    message,
                    submittedAt: new Date().toISOString()
                });
                console.log('✅ Client order saved to Firestore.');

                contactForm.reset();
                contactForm.style.display = 'none';
                formSuccess.classList.remove('hidden');

                setTimeout(() => {
                    formSuccess.classList.add('hidden');
                    contactForm.style.display = 'block';
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                }, 5000);

            } catch (err) {
                console.warn('⚠️ Firestore error:', err);
                alert('Something went wrong. Please try again or message on WhatsApp.');
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }


    const feedbackForm = document.getElementById('feedbackForm');
    const feedbackList = document.getElementById('feedbackList');

    // Helper: render an array of feedbacks into the feedbackList element
    function renderFeedbacks(feedbacks) {
        feedbackList.innerHTML = '';

        if (feedbacks.length === 0) {
            feedbackList.innerHTML = `
                <div class="testimonial-card glassmorphism" style="border: 2px dashed var(--glass-border); display: flex; align-items: center; justify-content: center; text-align: center; padding: 4rem 2rem; min-height: 250px; grid-column: 1 / -1;">
                    <div>
                        <div style="font-size: 3rem; margin-bottom: 1rem;">✨</div>
                        <h4 style="color: var(--text-main);">No feedback yet</h4>
                        <p class="text-muted" style="color: var(--text-muted);">Be the first to leave a review!</p>
                    </div>
                </div>
            `;
            return;
        }

        [...feedbacks].reverse().forEach(fb => {
            const card = document.createElement('div');
            card.className = 'testimonial-card glassmorphism animate fade-in-up visible';
            card.style.padding = '2rem';
            card.style.borderRadius = '12px';
            card.style.border = '1px solid var(--glass-border)';
            card.style.display = 'flex';
            card.style.flexDirection = 'column';
            card.style.justifyContent = 'space-between';
            card.style.position = 'relative';

            // --- View mode ---
            function showViewMode() {
                card.innerHTML = `
                    <div>
                        <div style="font-size: 2rem; margin-bottom: 1rem; color: var(--primary);">❝</div>
                        <p class="fb-message" style="margin-bottom: 1.5rem; color: var(--text-main); font-style: italic;">"${fb.message}"</p>
                    </div>
                    <div style="display: flex; align-items: center; justify-content: space-between; margin-top: auto;">
                        <div style="display: flex; align-items: center;">
                            <div style="width: 40px; height: 40px; border-radius: 50%; background: var(--primary); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; margin-right: 1rem; flex-shrink: 0;">
                                ${fb.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h4 style="margin: 0; color: var(--text-main); font-size: 1.1rem;">${fb.name}</h4>
                                <small style="color: var(--text-muted);">${new Date(fb.date).toLocaleDateString()}</small>
                            </div>
                        </div>
                        ${fb.id ? `
                        <div style="display: flex; gap: 0.5rem;">
                            <button class="edit-btn" title="Edit" style="background: rgba(99,102,241,0.15); border: 1px solid rgba(99,102,241,0.4); color: var(--primary); border-radius: 8px; padding: 0.4rem 0.7rem; cursor: pointer; font-size: 0.9rem; transition: all 0.2s;">✏️</button>
                            <button class="delete-btn" title="Delete" style="background: rgba(239,68,68,0.12); border: 1px solid rgba(239,68,68,0.35); color: #ef4444; border-radius: 8px; padding: 0.4rem 0.7rem; cursor: pointer; font-size: 0.9rem; transition: all 0.2s;">🗑️</button>
                        </div>` : ''}
                    </div>
                `;

                // Delete
                card.querySelector('.delete-btn')?.addEventListener('click', async () => {
                    if (!confirm(`Delete ${fb.name}'s feedback?`)) return;
                    try {
                        await db.collection('feedbacks').doc(fb.id).delete();
                        await loadFeedbacks();
                    } catch (err) {
                        alert('Could not delete. Try again.');
                    }
                });

                // Edit → switch to edit mode
                card.querySelector('.edit-btn')?.addEventListener('click', () => showEditMode());
            }

            // --- Edit mode ---
            function showEditMode() {
                card.innerHTML = `
                    <div style="display: flex; flex-direction: column; gap: 0.8rem;">
                        <div style="font-size: 1.5rem; color: var(--primary);">✏️ Edit Review</div>
                        <textarea class="edit-textarea" rows="4" style="width: 100%; background: var(--glass-bg); border: 1px solid var(--primary); color: var(--text-main); border-radius: 8px; padding: 0.8rem; font-family: inherit; font-size: 1rem; resize: vertical;">${fb.message}</textarea>
                        <div style="display: flex; gap: 0.8rem; justify-content: flex-end;">
                            <button class="cancel-edit-btn" style="background: transparent; border: 1px solid var(--glass-border); color: var(--text-muted); border-radius: 8px; padding: 0.5rem 1rem; cursor: pointer; font-size: 0.9rem;">Cancel</button>
                            <button class="save-edit-btn" style="background: var(--primary); border: none; color: white; border-radius: 8px; padding: 0.5rem 1.2rem; cursor: pointer; font-size: 0.9rem; font-weight: 600;">Save Changes</button>
                        </div>
                    </div>
                `;

                card.querySelector('.cancel-edit-btn').addEventListener('click', () => showViewMode());

                card.querySelector('.save-edit-btn').addEventListener('click', async () => {
                    const newMsg = card.querySelector('.edit-textarea').value.trim();
                    if (!newMsg) return;
                    const saveBtn = card.querySelector('.save-edit-btn');
                    saveBtn.textContent = 'Saving...';
                    saveBtn.disabled = true;
                    try {
                        await db.collection('feedbacks').doc(fb.id).update({ message: newMsg });
                        fb.message = newMsg; // update local copy
                        showViewMode();
                    } catch (err) {
                        alert('Could not save. Try again.');
                        saveBtn.textContent = 'Save Changes';
                        saveBtn.disabled = false;
                    }
                });
            }

            showViewMode();
            feedbackList.appendChild(card);
        });
    }

    // Load from Firestore; silently fall back to localStorage if unavailable
    async function loadFeedbacks() {
        if (!feedbackList) return;

        try {
            const snapshot = await db.collection('feedbacks').orderBy('date', 'asc').get();
            const feedbacks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            // Sync to localStorage as cache
            localStorage.setItem('feedbacks', JSON.stringify(feedbacks));
            renderFeedbacks(feedbacks);
        } catch (error) {
            // Firestore unavailable – fall back to locally stored feedbacks
            const local = localStorage.getItem('feedbacks');
            const feedbacks = local ? JSON.parse(local) : [];
            renderFeedbacks(feedbacks);
        }
    }

    // Initial load
    loadFeedbacks();

    if (feedbackForm) {
        feedbackForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const nameInput = document.getElementById('feedbackName');
            const messageInput = document.getElementById('feedbackMessage');
            const submitBtn = feedbackForm.querySelector('button[type="submit"]');

            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Posting...';
            submitBtn.disabled = true;

            const newFeedback = {
                name: nameInput.value,
                message: messageInput.value,
                date: new Date().toISOString()
            };

            try {
                await db.collection('feedbacks').add(newFeedback);
                feedbackForm.reset();
                await loadFeedbacks();
            } catch (error) {
                // Firestore unavailable – save to localStorage instead
                const local = localStorage.getItem('feedbacks');
                const feedbacks = local ? JSON.parse(local) : [];
                feedbacks.push(newFeedback);
                localStorage.setItem('feedbacks', JSON.stringify(feedbacks));
                feedbackForm.reset();
                renderFeedbacks(feedbacks);
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }

    // --- Dark Mode Toggle ---
    const themeToggle = document.getElementById('theme-toggle');
    const iconSun = document.querySelector('.icon-sun');
    const iconMoon = document.querySelector('.icon-moon');
    
    // Check saved theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        iconSun.classList.add('hidden');
        iconMoon.classList.remove('hidden');
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            if (currentTheme === 'dark') {
                document.documentElement.removeAttribute('data-theme');
                localStorage.setItem('theme', 'light');
                iconSun.classList.remove('hidden');
                iconMoon.classList.add('hidden');
            } else {
                document.documentElement.setAttribute('data-theme', 'dark');
                localStorage.setItem('theme', 'dark');
                iconSun.classList.add('hidden');
                iconMoon.classList.remove('hidden');
            }
        });
    }

    // --- Pricing Calculator ---
    const pageCountSlider = document.getElementById('page-count');
    const pageDisplay = document.getElementById('page-display');
    const calcSeo = document.getElementById('calc-seo');
    const calcCms = document.getElementById('calc-cms');
    const calcEcommerce = document.getElementById('calc-ecommerce');
    const totalCostDisplay = document.getElementById('total-cost');
    const messageInput = document.getElementById('message');
    const bookCalculatorBtn = document.getElementById('book-calculator-btn');

    function calculateTotal() {
        const pages = parseInt(pageCountSlider.value);
        let baseCost = 1000;
        let extraPagesCost = (pages > 1) ? (pages - 1) * 500 : 0;
        
        let addonsCost = 0;
        if (calcSeo.checked) addonsCost += parseInt(calcSeo.value);
        if (calcCms.checked) addonsCost += parseInt(calcCms.value);
        if (calcEcommerce.checked) addonsCost += parseInt(calcEcommerce.value);

        const total = baseCost + extraPagesCost + addonsCost;
        totalCostDisplay.textContent = total;
        pageDisplay.textContent = pages;
    }

    if (pageCountSlider) {
        pageCountSlider.addEventListener('input', calculateTotal);
        calcSeo.addEventListener('change', calculateTotal);
        calcCms.addEventListener('change', calculateTotal);
        calcEcommerce.addEventListener('change', calculateTotal);
        
        // Auto-fill form when booking via calculator
        if (bookCalculatorBtn) {
            bookCalculatorBtn.addEventListener('click', () => {
                const total = totalCostDisplay.textContent;
                messageInput.value = `Hi, I'm interested in a ${pageCountSlider.value}-page website. \nSelected Add-ons: \n- SEO: ${calcSeo.checked ? 'Yes' : 'No'} \n- CMS: ${calcCms.checked ? 'Yes' : 'No'} \n- E-commerce: ${calcEcommerce.checked ? 'Yes' : 'No'} \nEstimated Budget: ₹${total}`;
            });
        }
    }

    // --- FAQ Accordion ---
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            // Close all items
            faqItems.forEach(faq => faq.classList.remove('active'));
            // Open clicked item if it wasn't already open
            if (!isActive) {
                item.classList.add('active');
            }
        });
    });

});
