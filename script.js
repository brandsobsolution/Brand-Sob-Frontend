document.addEventListener("DOMContentLoaded", function() {
    // Register GSAP ScrollTrigger plugin for scroll-based animations
    gsap.registerPlugin(ScrollTrigger);

    // --- Mobile Navigation Toggle ---
    const burger = document.querySelector('.burger');
    const nav = document.querySelector('.nav-links');
    const navClose = document.querySelector('.nav-close');

    if (burger && nav) {
        const navLinks = nav.querySelectorAll('li:not(.nav-close)'); // Get individual navigation links (excluding close button)
        
        // Function to toggle navigation
        function toggleNav() {
            nav.classList.toggle('nav-active'); // Toggle active class for navigation menu
            
            // Animate navigation links with a stagger effect
            navLinks.forEach((link, index) => {
                // Apply animation if not already present, otherwise reset
                link.style.animation = link.style.animation ? '' : `navLinkFade 0.5s ease forwards ${index / 7 + 0.3}s`;
            });
            burger.classList.toggle('toggle'); // Animate burger icon to a close (X) state
        }
        
        // Add click listener to the burger icon to toggle mobile navigation
        burger.addEventListener('click', toggleNav);
        
        // Add click listener to the close button
        if (navClose) {
            navClose.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                toggleNav();
            });
            // Also add listener to the icon inside
            const closeIcon = navClose.querySelector('i');
            if (closeIcon) {
                closeIcon.addEventListener('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    toggleNav();
                });
            }
        }
        
        // Close nav when clicking on a link
        navLinks.forEach(item => {
            const link = item.querySelector('a');
            if (link) {
                link.addEventListener('click', () => {
                    if (nav.classList.contains('nav-active')) {
                        toggleNav();
                    }
                });
            }
        });
    }

    // --- Active Navigation Link Highlighting ---
    // Determine the current page's file name to highlight the corresponding navigation link
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-links a');

    navLinks.forEach(link => {
        const linkPath = link.getAttribute('href');
        // Ensure no links are active by default
        link.classList.remove('active');
        // If the link's href matches the current page, add the 'active' class
        if (linkPath === currentPath) {
            link.classList.add('active');
        }
    });

    // --- General Stagger Animation for list-like containers (Services, Portfolio, Team) ---
    const animatedLists = ['.service-list', '.portfolio-grid', '.team-grid', '.portfolio-grid-preview'];
    
    animatedLists.forEach(listClass => {
        const list = document.querySelector(listClass);
        if (list) {
            // Apply GSAP 'from' animation to children of selected lists
            gsap.from(list.children, {
                opacity: 0, // Start with opacity 0
                y: 50,      // Start 50px below final position
                duration: 0.8, // Animation duration
                stagger: 0.2,  // Stagger animation for each child
                scrollTrigger: {
                    trigger: list, // Element that triggers the animation
                    start: "top 85%", // Animation starts when top of trigger is 85% in viewport
                    // Play animation on scroll down, resume on scroll up, reverse on scroll up past start, reset on scroll up past trigger
                    toggleActions: "play resume reverse reset",
                }
            });
        }
    });
    
    // --- Universal Fade-in for Section Headers and Paragraphs ---
    // Targets any h2 or p that is a direct child of a .content section, and the contact container
    const contentElements = gsap.utils.toArray('.content > h2, .content > p, .contact-container');
    
    contentElements.forEach(elem => {
        // Apply GSAP 'from' animation to content elements
        gsap.from(elem, {
            opacity: 0, // Start with opacity 0
            y: 40,      // Start 40px below final position
            duration: 1, // Animation duration
            scrollTrigger: {
                trigger: elem, // Element that triggers the animation
                start: "top 88%", // Animation starts when top of trigger is 88% in viewport
                // Play animation on scroll down, resume on scroll up, reverse on scroll up past start, reset on scroll up past trigger
                toggleActions: "play resume reverse reset",
            }
        });
    });

    // --- Homepage-specific Hero Section Animation ---
    // Only runs if a '.hero-visual' element exists on the page
    if (document.body.querySelector('.hero-visual')) {
        const homeTimeline = gsap.timeline({ defaults: { ease: "power4.out", duration: 1.2 } });
        
        // Define a sequence of 'fromTo' animations for hero section elements
        homeTimeline
            // Animate H1 title: fade in and slide from left
            .fromTo('.hero-text h1', { opacity: 0, x: -50 }, { opacity: 1, x: 0, delay: 0.2 })
            // Animate subtitle: fade in and slide from left, staggered with H1
            .fromTo('.hero-text .subtitle', { opacity: 0, x: -50 }, { opacity: 1, x: 0 }, "-=0.9")
            // Animate CTA button: fade in and slide from bottom, staggered
            .fromTo('.hero-text .cta-button', { opacity: 0, y: 50 }, { opacity: 1, y: 0 }, "-=0.9")
            // Animate visual element 1: fade in, scale up, and slide from right, staggered
            .fromTo('.visual-element-1', { opacity: 0, scale: 0.8, x: 50 }, { opacity: 1, scale: 1, x: 0 }, "-=1")
            // Animate visual element 2: fade in, scale up, and slide from left, staggered
            .fromTo('.visual-element-2', { opacity: 0, scale: 0.8, x: -50 }, { opacity: 1, scale: 1, x: 0 }, "-=0.8");
    }
});

// --- ScrollTrigger Refresh on Window Load ---
// Ensures ScrollTrigger calculations are accurate after all images and resources are loaded
window.addEventListener('load', () => {
    ScrollTrigger.refresh();
});

// --- Contact Form Submission Handling ---
const form = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status"); // Element to display form submission status

// Asynchronous function to handle form submission
async function handleSubmit(event) {
    event.preventDefault(); // Prevent default form submission behavior
    const data = new FormData(event.target); // Get form data

    try {
        // Send form data to Formspree endpoint
        const response = await fetch(event.target.action, {
            method: form.method, // POST method
            body: data,         // Form data
            headers: {
                'Accept': 'application/json' // Expect JSON response
            }
        });

        if (response.ok) {
            formStatus.innerHTML = "Thanks for your submission!"; // Success message
            formStatus.style.display = "block"; // Show status message
            form.reset(); // Clear form fields
        } else {
            // Handle server-side errors or Formspree specific errors
            response.json().then(data => {
                if (Object.hasOwn(data, 'errors')) {
                    // Display specific error messages from Formspree
                    formStatus.innerHTML = data["errors"].map(error => error["message"]).join(", ");
                } else {
                    formStatus.innerHTML = "Oops! There was a problem submitting your form"; // Generic error
                }
                formStatus.style.display = "block"; // Show status message
            })
        }
    } catch (error) {
        // Handle network errors
        formStatus.innerHTML = "Oops! There was a problem submitting your form";
        formStatus.style.display = "block"; // Show status message
    }
}

// Attach submit event listener if the form exists
if (form) {
    form.addEventListener("submit", handleSubmit)
}

// --- Portfolio Modal Logic ---
const modal = document.getElementById("portfolio-modal");

if (modal) {
    const modalImg = document.getElementById("modal-img");
    const modalTitle = document.getElementById("modal-title");
    const modalDescription = document.getElementById("modal-description");
    const closeButton = document.querySelector(".close-button");

    // Add click listeners to all portfolio items to open the modal
    document.querySelectorAll('.portfolio-item').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault(); // Prevent default link behavior
            
            // Get data from the clicked portfolio item
            const img = this.querySelector('img');
            const title = this.querySelector('h3, h4');
            const description = this.querySelector('p');

            // Populate modal with item data
            modalImg.src = img.src;
            modalTitle.textContent = title.textContent;
            modalDescription.textContent = description.textContent;

            modal.style.display = "block"; // Display the modal
        });
    });

    // Close modal when the close button is clicked
    closeButton.addEventListener('click', () => {
        modal.style.display = "none";
    });

    // Close modal when clicking outside the modal content
    window.addEventListener('click', (event) => {
        if (event.target == modal) {
            modal.style.display = "none";
        }
    });
}

