// This script contains the functionality for the portfolio website,
// including theme switching, project slider, a welcome splash screen,
// and the new typing animation for the "Know More" button.

// =============================================================
// Welcome Splash Screen Logic
// This section ensures the splash screen is displayed initially
// and then smoothly fades out to reveal the main content.
// =============================================================
window.onload = function() {
    const splashScreen = document.getElementById('splashScreen');
    const mainContent = document.getElementById('mainContent');

    // It's good practice to hide overflow on the body during the splash screen
    // to prevent scrolling before the main content is ready.
    document.body.style.overflow = 'hidden';

    // Set a timeout to start the fade-out animation for the splash screen.
    // The 'zoomIn' text animation is 1 second long.
    // We add the 'fade-out' class after the text animation is complete (1000ms).
    setTimeout(() => {
        if (splashScreen) {
            splashScreen.classList.add('fade-out');
        }
    }, 100); // Drastically reduced delay to 0.1 seconds for quick fade-out

    // Listen for the 'animationend' event on the splash screen.
    // This ensures we only proceed after the fadeOut animation is complete.
    if (splashScreen) {
        splashScreen.addEventListener('animationend', (event) => {
            // Check if the completed animation is specifically the 'fadeOut' animation
            if (event.animationName === 'fadeOut') {
                if (splashScreen) {
                    // Once the fade-out is complete, completely hide the splash screen
                    // using the 'hidden' class (which sets display: none).
                    splashScreen.classList.add('hidden');
                }
                if (mainContent) {
                    // Make the main content visible
                    mainContent.style.display = 'block';
                }
                // Re-enable scrolling on the body
                document.body.style.overflow = '';

                // Now that the main content is visible, initialize all its features.
                // We call this function here to ensure GSAP animations and other
                // DOM-dependent scripts run only after the content is shown.
                initializeMainContent();
            }
        });
    } else {
        // Fallback: If splashScreen element is not found, immediately show main content
        // and initialize it. This prevents a blank page if HTML is malformed.
        if (mainContent) {
            mainContent.style.display = 'block';
        }
        document.body.style.overflow = '';
        initializeMainContent();
    }
};


// =============================================================
// Typing Animation Logic (TypeWriter Class)
// This class handles the dynamic typing effect for elements
// with the 'txt-type' class.
// =============================================================
class TypeWriter {
    constructor(txtElement, words, wait = 3000) {
        this.txtElement = txtElement;
        this.words = words;
        this.txt = '';
        this.wordIndex = 0;
        this.wait = parseInt(wait, 10);
        this.type(); // Start the typing animation immediately
        this.isDeleting = false;
    }

    type() {
        // Current word index (wraps around to the beginning of the array)
        const current = this.wordIndex % this.words.length;
        // Get full text of current word
        const fullTxt = this.words[current];

        // Check if currently deleting
        if (this.isDeleting) {
            // Remove character
            this.txt = fullTxt.substring(0, this.txt.length - 1);
        } else {
            // Add character
            this.txt = fullTxt.substring(0, this.txt.length + 1);
        }

        // Insert txt into current element
        this.txtElement.innerHTML = `<span class="txt">${this.txt}</span>`;

        // Initial Type Speed
        let typeSpeed = 150; // Speed of typing a character

        // If deleting, make it faster
        if (this.isDeleting) {
            typeSpeed /= 2;
        }

        // If word is complete
        if (!this.isDeleting && this.txt === fullTxt) {
            // Make pause at end
            typeSpeed = this.wait;
            // Set delete to true
            this.isDeleting = true;
        } else if (this.isDeleting && this.txt === '') {
            // If deleting and text is empty, switch to next word
            this.isDeleting = false;
            // Move to next word
            this.wordIndex++;
            // Pause before start typing new word
            typeSpeed = 500;
        }

        // Call type method again after a delay
        setTimeout(() => this.type(), typeSpeed);
    }
}

// Init TypeWriter on DOM Load for all elements with 'txt-type' class
function initTypeWriters() {
    // Find all elements that should have the typing effect
    const txtElements = document.querySelectorAll('.txt-type');
    txtElements.forEach(txtElement => {
        // Ensure the element has the necessary data attributes
        if (txtElement.hasAttribute('data-words') && txtElement.hasAttribute('data-wait')) {
            const words = JSON.parse(txtElement.getAttribute('data-words'));
            const wait = txtElement.getAttribute('data-wait');
            new TypeWriter(txtElement, words, wait);
        }
    });
}


// =============================================================
// Main Content Initialization Function
// All original DOMContentLoaded logic is moved here.
// This function will be called by the splash screen logic
// once the main content is ready to be displayed.
// =============================================================
function initializeMainContent() {
    // --- Theme Switcher ---
    const themeSwitch = document.getElementById('checkbox');
    const currentTheme = localStorage.getItem('theme');
    if (currentTheme) {
        document.body.classList.add(currentTheme);
        if (currentTheme === 'dark-mode') {
            themeSwitch.checked = true;
        }
    }
    function switchTheme(e) {
        if (e.target.checked) {
            document.body.classList.remove('light-mode');
            document.body.classList.add('dark-mode');
            localStorage.setItem('theme', 'dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
            localStorage.setItem('theme', 'light-mode');
        }
    }
    if (themeSwitch) {
        themeSwitch.addEventListener('change', switchTheme, false);
    }

    // --- GSAP Home Animation on Load ---
    const homeTextElements = document.querySelectorAll('#home .home-text-animate');
    if(homeTextElements.length > 0) {
        gsap.from(homeTextElements, {
            duration: 0.8, y: 50, opacity: 0, ease: "power2.out", stagger: 0.2, delay: 0.3 
        });
    }
    const homeImage = document.querySelector('#home .profile-image');
    if (homeImage) {
        gsap.from(homeImage, {
            duration: 1, opacity: 0, scale: 0.8, delay: 0.5, ease: "power3.out" 
        });
    }

    // --- Active Nav Link on Scroll ---
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    let navHeight = 70; 
    const navbarElement = document.querySelector('.navbar');
    if (navbarElement) {
        navHeight = navbarElement.offsetHeight;
    }

    // This function determines which nav link should be active based on scroll position
    function updateActiveNavLink() {
        let currentActiveSectionId = 'home'; // Default to 'home'

        // Iterate backwards through sections to find the topmost visible section
        // Adjust section.offsetTop by navHeight to account for fixed navbar
        for (let i = sections.length - 1; i >= 0; i--) {
            const section = sections[i];
            // Check if the scroll position is at or past the top of the section,
            // considering the fixed navbar height as an offset.
            if (window.scrollY + navHeight >= section.offsetTop) {
                currentActiveSectionId = section.id;
                break; // Found the highest section currently in view, stop iterating
            }
        }

        // Remove 'active' class from all links first
        navLinks.forEach((link) => {
            link.classList.remove('active');
        });
        
        // Add 'active' class to the link corresponding to the current active section
        const targetLink = document.querySelector(`.nav-link[href="#${currentActiveSectionId}"]`);
        if(targetLink) { 
            targetLink.classList.add('active'); 
        }
    }

    // Call it on page load to set initial active state
    updateActiveNavLink();
    // Add event listener for scroll to continuously update active state
    window.addEventListener('scroll', updateActiveNavLink); 

    // --- Scroll to Top Button Logic ---
    const scrollToTopBtn = document.getElementById('scrollToTopBtn');
    const scrollThreshold = 300; 

    function handleScroll() {
        if (scrollToTopBtn) {
            if (window.scrollY > scrollThreshold) {
                scrollToTopBtn.classList.add('show');
            } else {
                scrollToTopBtn.classList.remove('show');
            }
        }
    }

    window.addEventListener('scroll', handleScroll); 
    
    if (scrollToTopBtn) {
        scrollToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' }); 
        });
    }

    // --- Project Slider Logic ---
    // Combined logic for project and achievement sliders since they share structure
    function setupSlider(sliderSelector, slidesContainerSelector, slideSelector, prevBtnSelector, nextBtnSelector, totalSlides) {
        const slider = document.querySelector(sliderSelector);
        if (slider) {
            const slidesContainer = slider.querySelector(slidesContainerSelector);
            let currentSlide = 0;

            function updateSliderUI() {
                if (!slidesContainer) return; 
                slidesContainer.style.transform = `translateX(-${currentSlide * 100}%)`;
                const prevBtn = slider.querySelector(prevBtnSelector);
                const nextBtn = slider.querySelector(nextBtnSelector);
                if (prevBtn) { prevBtn.disabled = currentSlide === 0; } 
                if (nextBtn) { nextBtn.disabled = currentSlide === totalSlides - 1; } 
            }

            const nextBtn = slider.querySelector(nextBtnSelector);
            if (nextBtn) {
                nextBtn.addEventListener('click', () => {
                    if (currentSlide < totalSlides - 1) {
                        currentSlide++;
                        updateSliderUI();
                    }
                });
            }
            const prevBtn = slider.querySelector(prevBtnSelector);
            if (prevBtn) {
                prevBtn.addEventListener('click', () => {
                    if (currentSlide > 0) {
                        currentSlide--;
                        updateSliderUI();
                    }
                });
            }

            if(totalSlides > 0) {
                updateSliderUI();
            } else {
                if(prevBtn) prevBtn.style.display = 'none';
                if(nextBtn) nextBtn.style.display = 'none';
            }
        }
    }

    // Setup Project Slider
    const projectSlides = document.querySelectorAll('.project-slide');
    setupSlider('.project-slider', '.project-slides-container', '.project-slide', '.prev-btn', '.next-btn', projectSlides.length);

    // === Project Detail Expansion Logic ===
    const allProjectSlides = document.querySelectorAll('.project-slide'); 
    const detailContents = document.querySelectorAll('.project-detail-content');
    const closeDetailButtons = document.querySelectorAll('.close-detail-btn');

    function hideAllDetails() {
        detailContents.forEach(detail => {
            detail.style.display = 'none';
        });
    }

    allProjectSlides.forEach(slide => {
        const card = slide.querySelector('.project-post-card');
        const projectIndex = slide.dataset.projectIndex;

        if (card && projectIndex !== undefined) {
            slide.addEventListener('click', (e) => {
                // Prevent click on slider buttons or action icons from opening detail
                if (e.target.closest('.slider-btn, .post-actions')) {
                    return;
                }

                const targetDetailId = `project-detail-${projectIndex}`;
                const targetDetailElement = document.getElementById(targetDetailId);

                if (targetDetailElement) {
                    const isAlreadyOpen = targetDetailElement.style.display === 'block';
                    hideAllDetails(); // Hide all open details first
                    hideAllAchievementDetails(); // Ensure any open achievement details are also hidden
                    if (!isAlreadyOpen) {
                        targetDetailElement.style.display = 'block'; // Show target detail
                        targetDetailElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                }
            });
        }
    });

    closeDetailButtons.forEach(button => {
        button.addEventListener('click', () => {
            const detailToClose = button.closest('.project-detail-content');
            if(detailToClose) {
                detailToClose.style.display = 'none'; 
            }
        });
    });
    // === END: Project Detail Expansion Logic ===

    // === Achievement Slider Logic ===
    const achievementSlides = document.querySelectorAll('.achievement-slide');
    setupSlider('.achievement-slider', '.achievement-slides-container', '.achievement-slide', '.achievement-prev-btn', '.achievement-next-btn', achievementSlides.length);


    // === Achievement Detail Expansion Logic (Similar to Projects) ===
    const allAchievementSlides = document.querySelectorAll('.achievement-slide'); 
    const achievementDetailContents = document.querySelectorAll('#achievement-detail-area .project-detail-content'); // Use existing class
    
    function hideAllAchievementDetails() {
        achievementDetailContents.forEach(detail => {
            detail.style.display = 'none';
        });
    }

    allAchievementSlides.forEach(slide => {
        const card = slide.querySelector('.project-post-card'); // Still uses project-post-card
        const achievementIndex = slide.dataset.achievementIndex;

        if (card && achievementIndex !== undefined) {
            slide.addEventListener('click', (e) => {
                // Prevent click on slider buttons or action icons from opening detail
                if (e.target.closest('.slider-btn, .post-actions')) {
                    return;
                }

                const targetDetailId = `achievement-detail-${achievementIndex}`;
                const targetDetailElement = document.getElementById(targetDetailId);

                if (targetDetailElement) {
                    const isAlreadyOpen = targetDetailElement.style.display === 'block';
                    hideAllDetails(); // Hide any *project* details that might be open
                    hideAllAchievementDetails(); // Hide other achievement details
                    if (!isAlreadyOpen) {
                        targetDetailElement.style.display = 'block'; // Show target achievement detail
                        targetDetailElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                }
            });
        }
    });

    // Close buttons for achievement details will reuse the existing closeDetailButtons listener
    // as they share the .close-detail-btn and .project-detail-content classes.
    // Ensure that closeDetailButtons selection is broad enough to include new ones.

    // --- Update Footer Year ---
    const yearSpan = document.getElementById('current-year');
    if (yearSpan) { yearSpan.textContent = new Date().getFullYear(); }

    // --- Initialize TypeWriters after main content is visible ---
    initTypeWriters();
}
