// Navbar scroll effect
window.addEventListener('scroll', () => {
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Mobile menu toggle
function toggleMobileMenu() {
    const navLinks = document.querySelector('.nav-links');
    navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
}

// Intersection Observer for scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
        }
    });
}, observerOptions);

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Automation project video carousel
const automationMedia = document.querySelector('.automation-media');
if (automationMedia) {
    const videos = Array.from(automationMedia.querySelectorAll('.automation-video'));
    const counter = automationMedia.querySelector('.automation-counter');
    const toggleButton = automationMedia.querySelector('.automation-toggle');
    const toggleIcon = toggleButton.querySelector('i');
    const status = automationMedia.querySelector('.automation-status');
    let currentVideo = 0;

    function updatePlaybackControl(video) {
        const isPlaying = !video.paused && !video.ended;
        toggleIcon.className = isPlaying ? 'fas fa-pause' : 'fas fa-play';
        toggleButton.setAttribute('aria-label', `${isPlaying ? 'Pause' : 'Play'} simulation video`);
    }

    function playVideo(video) {
        status.textContent = '';
        video.play().catch(error => {
            updatePlaybackControl(video);
            status.textContent = error.name === 'NotAllowedError'
                ? 'Press play to start the simulation.'
                : 'Unable to play this simulation video.';
        });
    }

    function showAutomationVideo(index) {
        currentVideo = (index + videos.length) % videos.length;

        videos.forEach((video, videoIndex) => {
            const active = videoIndex === currentVideo;
            video.classList.toggle('active', active);
            if (active) {
                playVideo(video);
            } else {
                video.pause();
            }
        });

        counter.textContent = `${currentVideo + 1} / ${videos.length}`;
    }

    automationMedia.querySelector('.automation-prev').addEventListener('click', () => {
        showAutomationVideo(currentVideo - 1);
    });

    automationMedia.querySelector('.automation-next').addEventListener('click', () => {
        showAutomationVideo(currentVideo + 1);
    });

    toggleButton.addEventListener('click', () => {
        const video = videos[currentVideo];
        if (video.paused || video.ended) {
            playVideo(video);
        } else {
            video.pause();
        }
    });

    videos.forEach(video => {
        video.addEventListener('play', () => updatePlaybackControl(video));
        video.addEventListener('pause', () => updatePlaybackControl(video));
        video.addEventListener('ended', () => updatePlaybackControl(video));
        video.addEventListener('error', () => {
            if (video === videos[currentVideo]) {
                status.textContent = 'Unable to load this simulation video.';
                updatePlaybackControl(video);
            }
        });
    });

    showAutomationVideo(0);
}

// Form submission
function handleSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const subject = formData.get('subject').trim();
    const body = [
        `Name: ${formData.get('name').trim()}`,
        `Email: ${formData.get('email').trim()}`,
        '',
        formData.get('message').trim()
    ].join('\n');
    const mailto = `mailto:agebohnkengafac@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    form.querySelector('.form-status').textContent = 'Opening your email app. Review and send the draft there.';
    window.location.href = mailto;
}

// Canvas Animation - Circuit/Network Pattern
const canvas = document.getElementById('heroCanvas');
const ctx = canvas.getContext('2d');
let width, height;
let particles = [];
let connections = [];

function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}

class Particle {
    constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.radius = Math.random() * 2 + 1;
        this.opacity = Math.random() * 0.5 + 0.2;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 212, 170, ${this.opacity})`;
        ctx.fill();
    }
}

function initParticles() {
    particles = [];
    const count = Math.min(Math.floor(width * height / 15000), 80);
    for (let i = 0; i < count; i++) {
        particles.push(new Particle());
    }
}

function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 150) {
                const opacity = (1 - dist / 150) * 0.15;
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.strokeStyle = `rgba(0, 212, 170, ${opacity})`;
                ctx.lineWidth = 0.5;
                ctx.stroke();
            }
        }
    }
}

function drawGrid() {
    const gridSize = 60;
    ctx.strokeStyle = 'rgba(0, 212, 170, 0.03)';
    ctx.lineWidth = 0.5;

    for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
    }

    for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
    }
}

function animate() {
    ctx.clearRect(0, 0, width, height);

    drawGrid();

    particles.forEach(p => {
        p.update();
        p.draw();
    });

    drawConnections();

    requestAnimationFrame(animate);
}

window.addEventListener('resize', () => {
    resize();
    initParticles();
});

resize();
initParticles();
animate();

// Smooth scroll for nav links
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
