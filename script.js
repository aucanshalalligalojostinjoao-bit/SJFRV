
/* =================================
   1. CONFIGURACIÓN DEL CANVAS
================================= */

const canvas = document.getElementById('universe');
const ctx = canvas.getContext('2d');

let W, H;
let stars = [];
let particles = [];

let started = false;
let boost = 0;

/* =================================
   2. AJUSTAR TAMAÑO DE PANTALLA
================================= */

function resize() {

    W = canvas.width = innerWidth * devicePixelRatio;
    H = canvas.height = innerHeight * devicePixelRatio;

    canvas.style.width = innerWidth + 'px';
    canvas.style.height = innerHeight + 'px';

    makeStars();
    makeHeart();
}

/* =================================
   3. CREAR ESTRELLAS
================================= */

function makeStars() {

    stars = Array.from(
        {
            length: Math.min(
                500,
                Math.floor(innerWidth * innerHeight / 2300)
            )
        },

        () => ({

            x: Math.random() * W,
            y: Math.random() * H,

            r: Math.random() * 1.7 + .25,
            a: Math.random() * .8 + .15,
            s: Math.random() * .012 + .003

        })
    );
}

/* =================================
   4. FÓRMULA MATEMÁTICA DEL CORAZÓN
================================= */

function heartPoint(t, scale) {

    return {

        x: 16 * Math.pow(Math.sin(t), 3) * scale,

        y: -(
            13 * Math.cos(t)
            - 5 * Math.cos(2 * t)
            - 2 * Math.cos(3 * t)
            - Math.cos(4 * t)
        ) * scale

    };
}

/* =================================
   5. CREAR PARTÍCULAS DEL CORAZÓN
================================= */

function makeHeart() {

    particles = [];

    const cx = W / 2;
    const cy = H * .56;

    const base = Math.min(W, H) * .019;

    // 1800 partículas para formar el corazón

    for (let i = 0; i < 1800; i++) {

        let t = Math.random() * Math.PI * 2;

        let p = heartPoint(
            t,
            base * (.72 + Math.random() * .48)
        );

        let layer = Math.random() * 2 - 1;

        particles.push({

            x: cx + p.x + layer * base * 1.8,
            y: cy + p.y + layer * base * 1.8,

            ox: p.x,
            oy: p.y,

            phase: Math.random() * 6.28,

            size: Math.random() * 1.7 + .35,

            alpha: .3 + Math.random() * .7

        });

    }

    // 1200 partículas para las órbitas

    for (let i = 0; i < 1200; i++) {

        let a = Math.random() * Math.PI * 2;

        let r = Math.min(W, H) *
            (.19 + Math.random() * .19);

        particles.push({

            x: cx + Math.cos(a) * r * 1.5,
            y: cy + Math.sin(a) * r * .42,

            ox: Math.cos(a) * r * 1.5,
            oy: Math.sin(a) * r * .42,

            phase: Math.random() * 6.28,

            size: Math.random() * 1.5 + .3,

            alpha: .15 + Math.random() * .55,

            orbit: true

        });

    }
}

/* =================================
   6. ANIMACIÓN DEL UNIVERSO
================================= */

let tick = 0;


function draw() {

    requestAnimationFrame(draw);

    tick += .012;

    ctx.clearRect(0, 0, W, H);

    // Fondo luminoso

    const bg = ctx.createRadialGradient(
        W / 2,
        H * .55,
        0,
        W / 2,
        H * .55,
        Math.max(W, H) * .65
    );

    bg.addColorStop(
        0,
        'rgba(75,9,48,.22)'
    );

    bg.addColorStop(
        1,
        'rgba(0,0,0,0)'
    );

    ctx.fillStyle = bg;

    ctx.fillRect(0, 0, W, H);

    // Dibujar estrellas

    for (const s of stars) {

        s.a += s.s * (
            Math.random() > .5 ? 1 : -1
        );

        s.a = Math.max(
            .12,
            Math.min(.95, s.a)
        );

        ctx.fillStyle =
            `rgba(255,220,240,${s.a})`;

        ctx.beginPath();

        ctx.arc(
            s.x,
            s.y,
            s.r * devicePixelRatio,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }

    // Dibujar corazón cuando inicia

    if (started) {

        let cx = W / 2;
        let cy = H * .56;

        let scale = Math.min(W, H) * .019;

        ctx.save();

        ctx.translate(cx, cy);

        ctx.rotate(
            Math.sin(tick * .35) * .035
        );

        // Dibujar partículas

        for (const p of particles) {

            let pulse =
                1 + Math.sin(tick * 1.7 + p.phase) * .035;

            let x = p.ox * pulse;
            let y = p.oy * pulse;

            // Movimiento de las órbitas

            if (p.orbit) {

                let a = tick * .15 + p.phase * .04;

                let xx =
                    x * Math.cos(a) -
                    y * Math.sin(a);

                let yy =
                    x * Math.sin(a) +
                    y * Math.cos(a) * .55;

                x = xx;
                y = yy;
            }

            // Brillo de las partículas

            let tw = .45 + .55 *
                Math.sin(tick * 2 + p.phase);

            ctx.fillStyle = p.orbit

                ? `rgba(255,170,220,${p.alpha * tw})`

                : `rgba(255,${145 + Math.floor(tw * 90)},${190 + Math.floor(tw * 55)},${p.alpha * tw})`;

            ctx.shadowBlur = p.orbit ? 3 : 7;

            ctx.shadowColor = '#ff4b9e';

            ctx.beginPath();

            ctx.arc(
                x,
                y,
                p.size * devicePixelRatio,
                0,
                Math.PI * 2
            );

            ctx.fill();
        }

        ctx.restore();

        // Línea luminosa que atraviesa la escena

        let y = H * .56;

        let grad = ctx.createLinearGradient(
            0,
            y,
            W,
            y
        );

        grad.addColorStop(0, 'transparent');

        grad.addColorStop(
            .5,
            'rgba(255,180,225,.42)'
        );

        grad.addColorStop(1, 'transparent');

        ctx.fillStyle = grad;

        ctx.fillRect(
            0,
            y - 2 * devicePixelRatio,
            W,
            4 * devicePixelRatio
        );

    }
}

/* =================================
   7. GENERAR DESTELLOS
================================= */

function burst() {

    for (let i = 0; i < 22; i++) {

        let el = document.createElement('div');

        el.className = 'sparkle';

        el.textContent =
            Math.random() > .5 ? '✦' : '♥';

        el.style.left =
            Math.random() * 100 + 'vw';

        el.style.top =
            (35 + Math.random() * 50) + 'vh';

        el.style.color =
            Math.random() > .5
                ? '#ff8fc5'
                : '#fff0fa';

        el.style.fontSize =
            (10 + Math.random() * 18) + 'px';

        document.body.appendChild(el);

        setTimeout(() => el.remove(), 1100);

    }
}

/* =================================
   8. BOTÓN PARA INICIAR
================================= */

document.getElementById('start')
.addEventListener('click', () => {

    if (started) return;

    started = true;

    document.getElementById('intro')
        .classList.add('hidden');

    document.getElementById('content')
        .classList.add('show');

    document.getElementById('actions')
        .classList.add('show');

    document.getElementById('topTitle')
        .style.opacity = 1;

    burst();

});

/* =================================
   9. ABRIR LA CARTA
================================= */

document.getElementById('letterBtn')
.addEventListener('click', () => {

    document.getElementById('modal')
        .classList.add('open');

});

/* =================================
   10. CERRAR LA CARTA
================================= */

document.getElementById('close')
.addEventListener('click', () => {

    document.getElementById('modal')
        .classList.remove('open');

});

/* Cerrar al pulsar fuera de la carta */

document.getElementById('modal')
.addEventListener('click', e => {

    if (e.target.id === 'modal') {

        e.currentTarget.classList.remove('open');

    }

});

/* =================================
   11. ABRIR EL VERSÍCULO
================================= */

document.getElementById('verseBtn')
.addEventListener('click', () => {

    document.getElementById('verseModal')
        .classList.add('open');

});

/* =================================
   12. CERRAR EL VERSÍCULO
================================= */

document.getElementById('closeVerse')
.addEventListener('click', () => {

    document.getElementById('verseModal')
        .classList.remove('open');

});

/* Cerrar al pulsar fuera del versículo */

document.getElementById('verseModal')
.addEventListener('click', e => {

    if (e.target.id === 'verseModal') {

        e.currentTarget.classList.remove('open');

    }

});

/* =================================
   13. INICIAR EL PROYECTO
================================= */

addEventListener('resize', resize);

resize();

draw();
