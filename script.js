// Enhanced Smooth Scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const offsetTop = target.offsetTop - 80; // Account for fixed navbar
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

    window.requestAnimFrame = function () {
      return (
        window.requestAnimationFrame ||
        window.webkitRequestAnimationFrame ||
        window.mozRequestAnimationFrame ||
        window.oRequestAnimationFrame ||
        window.msRequestAnimationFrame ||
        function (callback) {
          window.setTimeout(callback, 1000 / 60);
        }
      );
    };

 

    window.onload = function () {
      let { c, canvas } = init("canvas"),
          w = canvas.width,
          h = canvas.height,
          mouse = { x: false, y: false },
          last_mouse = {};

      function dist(p1x, p1y, p2x, p2y) {
        return Math.sqrt(Math.pow(p2x - p1x, 2) + Math.pow(p2y - p1y, 2));
      }

      class segment {
        constructor(parent, l, a, first) {
          this.first = first;
          if (first) {
            this.pos = { x: parent.x, y: parent.y };
          } else {
            this.pos = { x: parent.nextPos.x, y: parent.nextPos.y };
          }
          this.l = l;
          this.ang = a;
          this.nextPos = {
            x: this.pos.x + this.l * Math.cos(this.ang),
            y: this.pos.y + this.l * Math.sin(this.ang),
          };
        }
        update(t) {
          this.ang = Math.atan2(t.y - this.pos.y, t.x - this.pos.x);
          this.pos.x = t.x + this.l * Math.cos(this.ang - Math.PI);
          this.pos.y = t.y + this.l * Math.sin(this.ang - Math.PI);
          this.nextPos.x = this.pos.x + this.l * Math.cos(this.ang);
          this.nextPos.y = this.pos.y + this.l * Math.sin(this.ang);
        }
        fallback(t) {
          this.pos.x = t.x;
          this.pos.y = t.y;
          this.nextPos.x = this.pos.x + this.l * Math.cos(this.ang);
          this.nextPos.y = this.pos.y + this.l * Math.sin(this.ang);
        }
        show() {
          c.lineTo(this.nextPos.x, this.nextPos.y);
        }
      }

      class tentacle {
        constructor(x, y, l, n, a) {
          this.x = x;
          this.y = y;
          this.l = l;
          this.n = n;
          this.t = {};
          this.rand = Math.random();
          this.segments = [new segment(this, this.l / this.n, 0, true)];
          for (let i = 1; i < this.n; i++) {
            this.segments.push(
              new segment(this.segments[i - 1], this.l / this.n, 0, false)
            );
          }
        }
        move(last_target, target) {
          this.angle = Math.atan2(target.y - this.y, target.x - this.x);
          this.dt = dist(last_target.x, last_target.y, target.x, target.y);
          this.t = {
            x: target.x - 0.8 * this.dt * Math.cos(this.angle),
            y: target.y - 0.8 * this.dt * Math.sin(this.angle)
          };
          if (this.t.x) {
            this.segments[this.n - 1].update(this.t);
          } else {
            this.segments[this.n - 1].update(target);
          }
          for (let i = this.n - 2; i >= 0; i--) {
            this.segments[i].update(this.segments[i + 1].pos);
          }
          if (dist(this.x, this.y, target.x, target.y) <= this.l + dist(last_target.x, last_target.y, target.x, target.y)) {
            this.segments[0].fallback({ x: this.x, y: this.y });
            for (let i = 1; i < this.n; i++) {
              this.segments[i].fallback(this.segments[i - 1].nextPos);
            }
          }
        }
        show(target) {
          if (dist(this.x, this.y, target.x, target.y) <= this.l) {
            c.globalCompositeOperation = "lighter";
            c.beginPath();
            c.moveTo(this.x, this.y);
            for (let i = 0; i < this.n; i++) {
              this.segments[i].show();
            }
            c.strokeStyle = "hsl(" + (this.rand * 60 + 180) + ",100%," + (this.rand * 60 + 25) + "%)";
            c.lineWidth = this.rand * 2;
            c.lineCap = "round";
            c.lineJoin = "round";
            c.stroke();
            c.globalCompositeOperation = "source-over";
          }
        }
        show2(target) {
          c.beginPath();
          if (dist(this.x, this.y, target.x, target.y) <= this.l) {
            c.arc(this.x, this.y, 2 * this.rand + 1, 0, 2 * Math.PI);
            c.fillStyle = "white";
          } else {
            c.arc(this.x, this.y, this.rand * 2, 0, 2 * Math.PI);
            c.fillStyle = "darkcyan";
          }
          c.fill();
        }
      }

      let maxl = 400, minl = 50, n = 30, numt = 600,
          tent = [], target = { x: 0, y: 0 }, last_target = {}, t = 0, q = 10;

      for (let i = 0; i < numt; i++) {
        tent.push(
          new tentacle(
            Math.random() * w,
            Math.random() * h,
            Math.random() * (maxl - minl) + minl,
            n,
            Math.random() * 2 * Math.PI
          )
        );
      }

      function draw() {
        if (mouse.x) {
          target.errx = mouse.x - target.x;
          target.erry = mouse.y - target.y;
        } else {
          target.errx = w / 2 + ((h / 2 - q) * Math.sqrt(2) * Math.cos(t)) / (Math.pow(Math.sin(t), 2) + 1) - target.x;
          target.erry = h / 2 + ((h / 2 - q) * Math.sqrt(2) * Math.cos(t) * Math.sin(t)) / (Math.pow(Math.sin(t), 2) + 1) - target.y;
        }
        target.x += target.errx / 10;
        target.y += target.erry / 10;
        t += 0.01;

        c.beginPath();
        c.arc(target.x, target.y, dist(last_target.x, last_target.y, target.x, target.y) + 5, 0, 2 * Math.PI);
        c.fillStyle = "hsl(210,100%,80%)";
        c.fill();

        for (let i = 0; i < numt; i++) {
          tent[i].move(last_target, target);
          tent[i].show2(target);
        }
        for (let i = 0; i < numt; i++) {
          tent[i].show(target);
        }
        last_target.x = target.x;
        last_target.y = target.y;
      }

      function loop() {
        window.requestAnimFrame(loop);
        c.clearRect(0, 0, w, h);
        draw();
      }

      window.addEventListener("resize", function () {
        let hero = document.querySelector('.hero');
        w = canvas.width = hero.offsetWidth;
        h = canvas.height = hero.offsetHeight;
        loop();
      });

      loop();

      canvas.addEventListener("mousemove", function (e) {
        last_mouse.x = mouse.x;
        last_mouse.y = mouse.y;
        mouse.x = e.pageX - this.offsetLeft;
        mouse.y = e.pageY - this.offsetTop;
      }, false);

      canvas.addEventListener("mouseleave", function () {
        mouse.x = false;
        mouse.y = false;
      });
    };
 

// Enhanced Intersection Observer with smooth animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('loaded');
            
            // Add staggered animation for child elements
            const children = entry.target.querySelectorAll('.service-card, .step, .contact-item, .pricing-card');
            children.forEach((child, index) => {
                setTimeout(() => {
                    child.style.opacity = '1';
                    child.style.transform = 'translateY(0)';
                }, index * 100);
            });
        }
    });
}, observerOptions);

// Observe sections for animation
document.querySelectorAll('section').forEach(section => {
    observer.observe(section);
});

// Enhanced Navbar Scroll Effect
let lastScrollTop = 0;
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    const currentScroll = window.pageYOffset || document.documentElement.scrollTop;
    
    if (currentScroll > lastScrollTop && currentScroll > 100) {
        // Scrolling down
        navbar.style.transform = 'translateY(-100%)';
    } else {
        // Scrolling up
        navbar.style.transform = 'translateY(0)';
    }
    
    // Background change on scroll
    if (currentScroll > 100) {
        navbar.style.background = 'rgba(255, 255, 255, 0.98)';
        navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
    } else {
        navbar.style.background = 'rgba(255, 255, 255, 0.95)';
        navbar.style.boxShadow = 'none';
    }
    
    lastScrollTop = currentScroll;
});

// Enhanced Button Click Effects
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', function(e) {
        // Create ripple effect
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.classList.add('ripple');
        
        this.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    });
});

// Add ripple effect CSS
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
    .btn {
        position: relative;
        overflow: hidden;
    }
    
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.3);
        transform: scale(0);
        animation: ripple-animation 0.6s linear;
        pointer-events: none;
    }
    
    @keyframes ripple-animation {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(rippleStyle);

// Enhanced Stats Counter Animation
function animateCounter(element, target, duration = 2000) {
    let start = 0;
    const increment = target / (duration / 16);
    
    const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
            element.textContent = target.toLocaleString();
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(start).toLocaleString();
        }
    }, 16);
}

// Enhanced Stats Observer
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const statNumber = entry.target.querySelector('.stat-number');
            const text = statNumber.textContent;
            
            if (text.includes('+')) {
                const number = parseInt(text.replace(/\D/g, ''));
                animateCounter(statNumber, number);
            } else if (text.includes('%')) {
                const number = parseInt(text.replace(/\D/g, ''));
                animateCounter(statNumber, number);
            }
            
            statsObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

document.querySelectorAll('.stat').forEach(stat => {
    statsObserver.observe(stat);
});

// Enhanced Hover Effects
document.querySelectorAll('.service-card, .pricing-card, .contact-item').forEach(card => {
    card.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-10px) scale(1.02)';
    });
    
    card.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0) scale(1)';
    });
});

// Smooth Parallax Effect
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero');
    const rate = scrolled * -0.5;
    
    if (hero) {
        hero.style.transform = `translateY(${rate}px)`;
    }
});

// Enhanced Mobile Menu with accessible toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
const navbarEl = document.querySelector('.navbar');

if (hamburger && navMenu) {
    if (!navMenu.id) navMenu.id = 'navMenu';
    hamburger.setAttribute('role', 'button');
    hamburger.setAttribute('tabindex', '0');
    hamburger.setAttribute('aria-controls', navMenu.id);
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'Menüyü aç/kapat');

    const setMenuTop = () => {
        if (!navbarEl || !navMenu) return;
        const rect = navbarEl.getBoundingClientRect();
        const navHeight = rect.height;
        navMenu.style.top = `${Math.ceil(navHeight)}px`;
    };

    const toggleMenu = () => {
        setMenuTop();
        const willOpen = !navMenu.classList.contains('active');
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
        hamburger.setAttribute('aria-expanded', String(willOpen));
        document.body.style.overflow = willOpen ? 'hidden' : 'auto';
    };

    hamburger.addEventListener('click', toggleMenu);
    hamburger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleMenu();
        }
        if (e.key === 'Escape') {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
            hamburger.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = 'auto';
        }
    });
}

// Update menu top on resize/scroll to avoid gaps
window.addEventListener('resize', () => {
    if (navMenu && navMenu.classList.contains('active')) {
        const rect = navbarEl?.getBoundingClientRect();
        if (rect) navMenu.style.top = `${Math.ceil(rect.height)}px`;
    }
});
window.addEventListener('scroll', () => {
    if (navMenu && navMenu.classList.contains('active')) {
        const rect = navbarEl?.getBoundingClientRect();
        if (rect) navMenu.style.top = `${Math.ceil(rect.height)}px`;
    }
});

// Close mobile menu when clicking outside
document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !navMenu.contains(e.target)) {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = 'auto';
    }
});

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-menu a').forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = 'auto';
    });
});

// Add touch support for mobile devices
if ('ontouchstart' in window) {
    document.body.classList.add('touch-device');
}

// Prevent zoom on double tap for mobile
let lastTouchEnd = 0;
document.addEventListener('touchend', function (event) {
    const now = (new Date()).getTime();
    if (now - lastTouchEnd <= 300) {
        event.preventDefault();
    }
    lastTouchEnd = now;
}, false);

// Enhanced Loading Animation
window.addEventListener('load', () => {
    document.body.classList.add('loaded');
    
    // Animate hero section elements with stagger
    const heroElements = document.querySelectorAll('.hero-content > *');
    heroElements.forEach((el, index) => {
        setTimeout(() => {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
        }, index * 200);
    });
    
    // Animate sections on load
    document.querySelectorAll('section').forEach((section, index) => {
        setTimeout(() => {
            section.style.opacity = '1';
            section.style.transform = 'translateY(0)';
        }, index * 300);
    });
});

// Enhanced Active Navigation
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-menu a');
    
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (window.pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// Add smooth reveal animation for sections
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('section').forEach(section => {
    revealObserver.observe(section);
});

// Enhanced Form Validation (if forms are added later)
function validateForm(form) {
    const inputs = form.querySelectorAll('input[required], textarea[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!input.value.trim()) {
            input.classList.add('error');
            isValid = false;
        } else {
            input.classList.remove('error');
            input.classList.add('success');
        }
    });
    
    return isValid;
}

// Add error styling for forms
const formStyle = document.createElement('style');
formStyle.textContent = `
    .error {
        border-color: #e74c3c !important;
        box-shadow: 0 0 5px rgba(231, 76, 60, 0.3) !important;
        animation: shake 0.5s ease-in-out;
    }
    
    .success {
        border-color: #2ecc71 !important;
        box-shadow: 0 0 5px rgba(46, 204, 113, 0.3) !important;
    }
    
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
`;
document.head.appendChild(formStyle);

// Lazy loading for images (if real images are added)
function lazyLoadImages() {
    const images = document.querySelectorAll('img[data-src]');
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                img.style.opacity = '0';
                img.style.transform = 'scale(0.8)';
                
                setTimeout(() => {
                    img.style.transition = 'all 0.6s ease';
                    img.style.opacity = '1';
                    img.style.transform = 'scale(1)';
                }, 100);
                
                imageObserver.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
}

// Initialize lazy loading
lazyLoadImages();

// Geri Dönüşüm Yap butonuna tıklayınca 'Nasıl Çalışır' (#process) kısmına kaydır
const recycleBtn = document.getElementById('recycleBtn');
if (recycleBtn) {
    recycleBtn.addEventListener('click', function(e) {
        e.preventDefault();
        const processSection = document.getElementById('process');
        if (processSection) {
            processSection.scrollIntoView({ behavior: 'smooth' });
        }
    });
}

// Daha Fazla Bilgi butonuna tıklayınca 'Hakkımızda' (#about) kısmına kaydır
const infoBtn = document.getElementById('infoBtn');
if (infoBtn) {
    infoBtn.addEventListener('click', function(e) {
        e.preventDefault();
        const aboutSection = document.getElementById('about');
        if (aboutSection) {
            aboutSection.scrollIntoView({ behavior: 'smooth' });
        }
    });
}

// Telefon simgesine tıklayınca 'İletişim' (#contact) kısmına kaydır
const contactPhoneIcon = document.getElementById('contactPhoneIcon');
if (contactPhoneIcon) {
    contactPhoneIcon.style.cursor = 'pointer';
    contactPhoneIcon.addEventListener('click', function(e) {
        e.preventDefault();
        const contactSection = document.getElementById('contact');
        if (contactSection) {
            contactSection.scrollIntoView({ behavior: 'smooth' });
        }
    });
}

// Random Statistics Generator (One-time generation)
function generateRandomStats() {
    // Check if stats already exist in localStorage
    const existingStats = localStorage.getItem('elektroKartStats');
    
    if (existingStats) {
        // Use existing stats from localStorage
        const stats = JSON.parse(existingStats);
        updateStatsDisplay(stats);
        console.log(`Using existing stats: ${stats.recycledCards}+ cards, ${stats.happyCustomers}+ customers, %${stats.safeProcess} safe process`);
        return;
    }
    
    // Generate new random stats only once
    const minRecycled = 1000000;
    const maxRecycled = 5000000;
    const recycledCards = Math.floor(Math.random() * (maxRecycled - minRecycled + 1)) + minRecycled;
    
    // Generate random number for happy customers (proportional to recycled cards)
    const minCustomers = Math.floor(recycledCards / 2000); // Minimum 1 customer per 2000 cards
    const maxCustomers = Math.floor(recycledCards / 500);  // Maximum 1 customer per 500 cards
    const happyCustomers = Math.floor(Math.random() * (maxCustomers - minCustomers + 1)) + minCustomers;
    
    // Generate random percentage for safe process (95-100%)
    const safeProcess = Math.floor(Math.random() * 6) + 95; // 95% to 100%
    
    // Save stats to localStorage
    const stats = {
        recycledCards: recycledCards,
        happyCustomers: happyCustomers,
        safeProcess: safeProcess
    };
    
    localStorage.setItem('elektroKartStats', JSON.stringify(stats));
    
    // Update the display
    updateStatsDisplay(stats);
    
    console.log(`Generated new random stats: ${formatNumber(recycledCards)}+ cards, ${formatNumber(happyCustomers)}+ customers, %${safeProcess} safe process`);
}

// Helper function to update stats display
function updateStatsDisplay(stats) {
    const formatNumber = (num) => {
        return num.toLocaleString('tr-TR');
    };
    
    const recycledElement = document.getElementById('recycledCards');
    const customersElement = document.getElementById('happyCustomers');
    const processElement = document.getElementById('safeProcess');
    
    if (recycledElement) {
        recycledElement.textContent = formatNumber(stats.recycledCards) + '+';
    }
    
    if (customersElement) {
        customersElement.textContent = formatNumber(stats.happyCustomers) + '+';
    }
    
    if (processElement) {
        processElement.textContent = '%' + stats.safeProcess;
    }
}

// Generate random stats when page loads (only once)
document.addEventListener('DOMContentLoaded', function() {
    generateRandomStats();
});

console.log('ElektroKart website loaded successfully! 🚀');
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();
  
      const target = document.querySelector(this.getAttribute("href"));
      if (target) {
        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }
    });
  });
  

// Contact button functionality for pricing cards
document.addEventListener('DOMContentLoaded', function() {
    const contactButtons = document.querySelectorAll('.btn-contact');
    
    contactButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Check if we're on the pricing page
            if (window.location.pathname.includes('pricing.html')) {
                // Redirect to main page contact section
                window.location.href = 'index.html#contact';
            } else {
                // Scroll to contact section on main page
                const contactSection = document.getElementById('contact');
                if (contactSection) {
                    contactSection.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });
}); 