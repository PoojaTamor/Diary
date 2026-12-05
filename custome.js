
        :root {
            --bg-cream: #faf6f2;
            --primary-dark: #2c1814;
            --primary-mid: #472721;
            --accent-rose: #9e4736;
            --accent-copper: #b85d43;
            --accent-soft: #e6cbc2;
            --border-warm: #e4d5ce;
            --wood-dark: #26120b;
            --wood-mid: #422116;
            --wood-light: #633423;
            --gold-accent: #d4af37;
        }

        * {
            padding: 0;
            margin: 0;
            box-sizing: border-box;
            -webkit-tap-highlight-color: transparent;
        }

        body {
            background: radial-gradient(circle at top, #2c1b17 0%, #160c0a 100%);
            font-family: 'Lora', serif;
            color: #f8efe9;
            min-height: 100vh;
            width: 100vw;
            overflow-x: hidden;
            perspective: 1600px;
        }

        svg.lucide {
            width: 18px;
            height: 18px;
            stroke-width: 2;
            vertical-align: middle;
            flex-shrink: 0;
        }

        /* ==========================================
           1. MAIN 3D BOOKCASE SCREEN
           ========================================== */
        .library-screen {
            min-height: 100vh;
            padding: 26px 16px 90px 16px;
        }

        .library-screen.hidden { display: none; }

        /* ==========================================
           2. REALISTIC 3D WOODEN BOOKCASE FRAME
           ========================================== */
        .bookcase-frame {
            max-width: 1120px;
            margin: 15px auto 0 auto;
            background: linear-gradient(90deg, var(--wood-dark) 0%, var(--wood-mid) 3%, var(--wood-mid) 97%, var(--wood-dark) 100%);
            border: 16px solid var(--wood-dark);
            border-radius: 12px 12px 6px 6px;
            box-shadow: 
                0 30px 65px rgba(0, 0, 0, 0.9),
                inset 0 0 45px rgba(0, 0, 0, 0.88);
            position: relative;
        }

        .bookcase-frame::before {
            content: '';
            position: absolute;
            top: -28px;
            left: -24px;
            right: -24px;
            height: 15px;
            background: linear-gradient(180deg, var(--wood-light), var(--wood-dark));
            border-radius: 6px 6px 0 0;
            box-shadow: 0 6px 16px rgba(0,0,0,0.75);
        }

        .shelf-header-strip {
            background: rgba(18, 9, 6, 0.72);
            padding: 10px 24px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 1px solid rgba(230, 203, 194, 0.14);
        }

        .shelf-header-strip h2 {
            font-family: 'Playfair Display', serif;
            font-size: 16px;
            color: var(--accent-soft);
            margin: 0;
            display: flex;
            align-items: center;
            gap: 8px;
        }

       .btn-add-story {
    background: rgb(0 0 0 / 16%);
    color: #ffffff;
    border: 1px solid rgb(255 255 255 / 45%);
    border-radius: 20px;
    padding: 4px 12px;
    font-size: 11px;
    font-family: 'Playfair Display', serif;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 5px;
    transition: 0.2s;
}
        .btn-add-story:hover {
            background: var(--gold-accent);
            color: #1c0f0c;
        }
        .btn-add-story svg.lucide { width: 13px; height: 13px; }

        .shelf-row {
            position: relative;
            padding: 32px 26px 0 26px;
            min-height: 255px;
            display: flex;
            align-items: flex-end;
            gap: 14px;
            background: linear-gradient(180deg, rgba(8,4,2,0.88) 0%, rgba(25,12,8,0.45) 65%, rgba(0,0,0,0.75) 100%);
            box-shadow: inset 0 18px 26px -10px rgba(0,0,0,0.95);
            flex-wrap: wrap;
        }

        .shelf-plank {
            height: 22px;
            background: linear-gradient(180deg, var(--wood-light) 0%, var(--wood-mid) 45%, var(--wood-dark) 100%);
            border-top: 2px solid #7d4531;
            box-shadow: 
                0 12px 22px rgba(0, 0, 0, 0.85),
                inset 0 -3px 6px rgba(0,0,0,0.65);
            position: relative;
            z-index: 5;
        }

        .shelf-book-item {
            width: 56px;
            height: 215px;
            border-radius: 3px 6px 6px 3px;
            position: relative;
            cursor: pointer;
            transform-style: preserve-3d;
            transform-origin: bottom center;
            transition: transform 0.42s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.42s ease;
            box-shadow: 
                -3px 0 7px rgba(0,0,0,0.65),
                inset 3px 0 5px rgba(255,255,255,0.22),
                inset -3px 0 6px rgba(0,0,0,0.6);
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            align-items: center;
            padding: 12px 4px;
            user-select: none;
            background-size: cover;
            background-position: center;
        }

        .shelf-book-item::before, .shelf-book-item::after {
            content: '';
            width: 100%;
            height: 3px;
            background: rgba(255, 255, 255, 0.16);
            border-top: 1px solid rgba(0,0,0,0.45);
            border-bottom: 1px solid rgba(0,0,0,0.45);
            z-index: 2;
        }

        .book-pages-top {
            position: absolute;
            top: -5px;
            left: 3px;
            right: 3px;
            height: 5px;
            background: repeating-linear-gradient(90deg, #f3e9d2 0px, #d8cbb0 2px);
            border-radius: 2px 2px 0 0;
            transform: skewX(-25deg);
            opacity: 0.9;
        }

        .spine-overlay-tint {
            position: absolute;
            inset: 0;
            background: linear-gradient(180deg, rgba(20,10,8,0.55) 0%, rgba(20,10,8,0.75) 100%);
            border-radius: inherit;
            z-index: 1;
        }

        .spine-title {
            position: relative;
            z-index: 2;
            writing-mode: vertical-rl;
            text-orientation: mixed;
            
            font-family: 'Cinzel', serif;
            font-size: 0.78rem;
            font-weight: 700;
            letter-spacing: 1.3px;
            color: #fdf5e6;
            max-height: 138px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .spine-lock-badge {
            position: relative;
            z-index: 2;
            background: var(--accent-rose);
            color: #fff;
            width: 22px;
            height: 22px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 1px solid #f7e6e0;
            box-shadow: 0 2px 6px rgba(0,0,0,0.5);
        }

        .spine-lock-badge svg.lucide {
            width: 11px;
            height: 11px;
        }

        .spine-open-badge {
            position: relative;
            z-index: 2;
            background: rgba(212, 175, 55, 0.95);
            color: #1c0f0c;
            width: 22px;
            height: 22px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 1px solid #fff3c4;
            box-shadow: 0 2px 6px rgba(0,0,0,0.5);
        }

        .spine-open-badge svg.lucide {
            width: 11px;
            height: 11px;
        }

        .shelf-book-item:hover {
            transform: translateY(-16px) translateZ(35px) rotateX(-8deg) scale(1.04);
            box-shadow: 
                0 22px 30px rgba(0,0,0,0.88),
                inset 3px 0 6px rgba(255,255,255,0.35);
            z-index: 15;
        }

        .shelf-book-item.pulling-out {
            animation: pullBookOut 0.75s cubic-bezier(0.25, 1, 0.5, 1) forwards;
            z-index: 50;
        }

        @keyframes pullBookOut {
            0% {
                transform: translateY(-16px) translateZ(35px) rotateX(-8deg);
            }
            50% {
                transform: translateY(-42px) translateZ(140px) rotateY(-25deg) rotateX(-5deg) scale(1.16);
            }
            100% {
                transform: translateY(-85px) translateZ(250px) rotateY(-85deg) scale(1.32);
                opacity: 0;
            }
        }

        /* ==========================================
           3. BOTTOM-RIGHT FLOATING CREATE NOTEBOOK ICON
           ========================================== */
        .fab-create-notebook {
            position: fixed;
            bottom: 26px;
            right: 26px;
            z-index: 900;
            display: flex;
            align-items: center;
            gap: 10px;
            background: linear-gradient(135deg, var(--accent-copper) 0%, var(--accent-rose) 100%);
            color: #ffffff;
            border: 2px solid #f7e6e0;
            border-radius: 50px;
            padding: 13px 20px;
            cursor: pointer;
            box-shadow: 0 10px 28px rgba(0, 0, 0, 0.65);
            font-family: 'Playfair Display', serif;
            font-weight: 700;
            font-size: 14px;
            transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease;
        }

        .fab-create-notebook:hover {
            transform: translateY(-4px) scale(1.04);
            box-shadow: 0 14px 34px rgba(158, 71, 54, 0.55);
        }

        .fab-create-notebook svg.lucide {
            width: 21px;
            height: 21px;
        }

        /* ==========================================
           4. FULL-SCREEN 3D VERCEL STORYBOOK READER
           ========================================== */
        .vercel-book-workspace {
            display: none;
            position: fixed;
            inset: 0;
            width: 100vw;
            height: 100vh;
            background: radial-gradient(circle at center, #2e201e 0%, #140d0c 100%);
            z-index: 2200;
            overflow: hidden;
            animation: fadeInBookStage 0.45s ease forwards;
        }

        .vercel-book-workspace.active {
            display: flex;
            flex-direction: column;
        }

        @keyframes fadeInBookStage {
            from { opacity: 0; transform: scale(0.96); }
            to { opacity: 1; transform: scale(1); }
        }

        .vercel-book-iframe {
            width: 100%;
            height: 100%;
            border: none;
            background: transparent;
        }

        .vercel-floating-controls {
            position: fixed;
            bottom: 24px;
            right: 24px;
            z-index: 2300;
            display: flex;
            align-items: center;
            gap: 10px;
        }

        .v-ctrl-btn {
            display: flex;
            align-items: center;
            gap: 7px;
            padding: 10px 18px;
            border-radius: 50px;
            border: 1.5px solid var(--accent-copper);
            background: rgba(34, 20, 18, 0.92);
            color: #fdf8f5;
            font-family: 'Playfair Display', serif;
            font-size: 13px;
            font-weight: 700;
            cursor: pointer;
            text-decoration: none;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.7);
            backdrop-filter: blur(8px);
            transition: 0.25s;
        }

        .v-ctrl-btn:hover {
            background: var(--accent-rose);
            color: #fff;
            border-color: #f7e6e0;
            transform: translateY(-2px);
        }

        .v-ctrl-btn svg.lucide {
            width: 16px;
            height: 16px;
        }

        /* ==========================================
           5. MODALS (PIN, CREATE, COVER, ADD STORYBOOK)
           ========================================== */
        .modal-overlay {
            position: fixed;
            inset: 0;
            background: rgba(22, 11, 9, 0.84);
            backdrop-filter: blur(6px);
            display: none;
            justify-content: center;
            align-items: center;
            z-index: 2000;
            padding: 15px;
        }

        .modal-overlay.active { display: flex; }

        .modal-box {
            background: #fdf9f7;
            width: 100%;
            max-width: 470px;
            border-radius: 14px;
            padding: 24px;
            box-shadow: 0 20px 50px rgba(0,0,0,0.65);
            border: 2px solid var(--accent-copper);
            color: var(--primary-dark);
            max-height: 92vh;
            overflow-y: auto;
        }

        .modal-box h3 {
            font-family: 'Playfair Display', serif;
            margin-bottom: 6px;
            font-size: 20px;
            display: flex;
            align-items: center;
            gap: 8px;
            color: var(--primary-dark);
        }

        .modal-box h3 svg.lucide {
            color: var(--accent-rose);
            width: 20px;
            height: 20px;
        }

        .modal-icon-circle {
            width: 52px;
            height: 52px;
            border-radius: 50%;
            background: #f5e6e1;
            color: var(--accent-rose);
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 10px auto;
            border: 1.5px solid var(--accent-soft);
        }

        .modal-icon-circle svg.lucide {
            width: 24px;
            height: 24px;
        }

        .form-group { margin-bottom: 13px; }
        .form-group label { display: block; font-size: 12px; font-weight: 700; margin-bottom: 4px; color: var(--primary-mid); }
        .size-hint {
            font-size: 11px;
            color: var(--accent-rose);
            display: flex;
            align-items: center;
            gap: 5px;
            margin-bottom: 6px;
        }
        .size-hint svg.lucide { width: 13px; height: 13px; }

        .form-control {
            width: 100%;
            padding: 10px 12px;
            border: 1px solid #d4beb6;
            border-radius: 8px;
            background: #ffffff;
            font-family: 'Lora', serif;
            font-size: 14px;
            color: #222;
            outline: none;
            transition: border-color 0.2s;
        }
        .form-control:focus {
            border-color: var(--accent-rose);
        }

        /* .ink-dot {
            width: 22px;
            height: 22px;
            border-radius: 50%;
            cursor: pointer;
            border: 2px solid transparent;
            transition: 0.2s;
            flex-shrink: 0;
        }

        .ink-dot.active {
            transform: scale(1.18);
            border-color: var(--accent-copper);
            box-shadow: 0 0 0 2px #fff;
        } */

        .cover-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .upload-box {
            border: 1.5px dashed var(--accent-copper);
            border-radius: 8px;
            padding: 10px;
            text-align: center;
            background: #faf3f0;
        }
        .upload-box input[type="file"] { width: 100%; font-size: 11px; margin-top: 5px; }
        .mini-preview { width: 45px; height: 40px; object-fit: cover; margin: 6px auto 0; border-radius: 3px; border: 1px solid var(--accent-rose); display: none; }

        .btn-custom {
            padding: 10px 16px;
            border-radius: 8px;
            border: none;
            background: #735c56;
            color: #fdfbf7;
            cursor: pointer;
            font-family: 'Playfair Display', serif;
            font-size: 14px;
            font-weight: 600;
            transition: 0.2s;
        }
        .btn-custom:hover { opacity: 0.92; }
        .btn-custom-primary {
            background: linear-gradient(135deg, var(--accent-copper) 0%, var(--accent-rose) 100%);
            color: #ffffff;
            font-weight: 700;
        }
        .modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 15px; }

        /* ==========================================
           6. 3D OPEN NOTEBOOK WORKSPACE
           ========================================== */
        .workspace-wrapper {
            display: none;
            width: 100vw;
            height: 100vh;
            overflow: hidden;
            position: relative;
            background: radial-gradient(circle at center, #2e201e 0%, #140d0c 100%);
        }

        .workspace-wrapper.active { display: block; }

        .top-bar {
            position: fixed;
            top: 18px;
            left: 50%;
            transform: translateX(-50%);
            z-index: 150;
            display: flex;
            align-items: center;
            gap: 6px;
            background: rgba(34, 20, 18, 0.88);
            padding: 6px 10px;
            border-radius: 30px;
            backdrop-filter: blur(10px);
            border: 1px solid rgba(230, 203, 194, 0.35);
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.45);
            transition: opacity 0.3s, transform 0.3s;
        }

        .top-bar.hidden-while-writing {
            opacity: 0;
            pointer-events: none;
            transform: translate(-50%, -20px);
        }

        .top-bar input {
            padding: 5px 10px;
            border-radius: 20px;
            border: 1px solid rgba(230, 203, 194, 0.4);
            background: rgba(253, 249, 247, 0.96);
            outline: none;
            width: 92px;
            font-size: 12px;
            text-align: center;
            color: var(--primary-dark);
            font-family: 'Lora', serif;
        }

        .top-btn {
            padding: 5px 14px;
            border-radius: 20px;
            border: none;
            background: linear-gradient(135deg, var(--accent-copper) 0%, var(--accent-rose) 100%);
            color: #ffffff;
            cursor: pointer;
            font-family: 'Playfair Display', serif;
            font-weight: 700;
            font-size: 12px;
            transition: 0.2s;
            white-space: nowrap;
        }

        /* ==========================================
           7. CLEAN ON-PAGE WRITING EDITOR
           ========================================== */
        .live-write-toolbar {
            position: fixed;
            top: 14px;
            left: 50%;
            transform: translateX(-50%) translateY(-120px);
            z-index: 450;
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            justify-content: center;
            gap: 8px;
            background: rgba(34, 20, 18, 0.95);
            padding: 8px 16px;
            border-radius: 30px;
            backdrop-filter: blur(12px);
            border: 1.5px solid var(--accent-copper);
            box-shadow: 0 12px 32px rgba(0, 0, 0, 0.75);
            transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s;
            opacity: 0;
            pointer-events: none;
            max-width: 94vw;
        }

        .live-write-toolbar.active {
            transform: translateX(-50%) translateY(0);
            opacity: 1;
            pointer-events: auto;
        }

        .toolbar-select {
            padding: 5px 10px;
            border-radius: 20px;
            border: 1px solid rgba(230, 203, 194, 0.4);
            background: #fdf9f7;
            color: var(--primary-dark);
            font-size: 12px;
            font-family: 'Lora', serif;
            outline: none;
            cursor: pointer;
        }

        .toolbar-btn-icon {
            background: rgba(255, 255, 255, 0.12);
            color: #fdf8f5;
            border: 1px solid rgba(230, 203, 194, 0.35);
            border-radius: 20px;
            padding: 12px 12px;
            font-size: 12px;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            gap: 5px;
            transition: 0.2s;
            white-space: nowrap;
        }
        .live-write-toolbar .top-btn{
              padding: 11px 12px; 
        }
        .toolbar-btn-icon:hover { background: rgba(255, 255, 255, 0.22); }
        .toolbar-btn-icon svg.lucide { width: 14px; height: 14px; }

        .live-title-input {
            width: 100%;
            display: block;
            text-align: left;
            background: transparent;
            border: none;
            border-bottom: 1.5px dashed rgba(158, 71, 54, 0.5);
            font-family: 'Playfair Display', serif;
            font-size: clamp(15px, 1.9vw, 19px);
            color: var(--primary-dark);
            font-weight: 700;
            margin-bottom: 6px;
            padding: 2px 0;
            outline: none;
        }
        .live-title-input::placeholder { color: rgba(44, 24, 20, 0.4); }

        /* .live-textarea-wrap {
            position: relative;
            width: 100%;
            flex: 1;
            display: flex;
            flex-direction: column;
            min-height: 150px;
        } */

        /* .live-page-textarea {
            width: 100%;
            height: 100%;
            flex: 1;
            display: block;
            text-align: left;
            background: transparent;
            border: none;
            resize: none;
            outline: none;
            font-size: clamp(17px, 1.6vw, 20px);
            line-height: 26px;
            color: #222222;
            font-family: 'Caveat', cursive;
            padding: 0;
            caret-color: var(--accent-rose);
        } */
        
        /* Rich Editable Page Area (Replaces textarea + top photo strip) */
.live-rich-editor {
    width: 100%;
    flex: 1;
    min-height: 0; /* IMPORTANT: 150px ki jagah 0 karna zaroori hai */
    overflow-y: auto;
    -webkit-overflow-scrolling: touch; /* Mobile smooth scroll */
    touch-action: pan-y; /* Vertical scroll allow karne ke liye */
    user-select: text; /* Mobile par typing aur selection smooth rakhne ke liye */
    -webkit-user-select: text;
    text-align: left;
    outline: none;
    font-size: clamp(17px, 1.6vw, 20px);
    line-height: 26px;
    color: #222222;
    font-family: 'Caveat', cursive;
    caret-color: var(--accent-rose);
    word-break: break-word;
    padding-right: 4px;
    padding-bottom: 24px; /* Neeche thoda extra space taaki last line dikhe */
}

.live-rich-editor:empty::before {
    content: attr(data-placeholder);
    color: rgba(115, 92, 86, 0.55);
    font-style: italic;
    pointer-events: none;
}

.live-rich-editor::-webkit-scrollbar { width: 3px; }
.live-rich-editor::-webkit-scrollbar-thumb { background: rgba(158, 71, 54, 0.45); border-radius: 3px; }

/* Inline Floated & Resizable Polaroid Image (In Editor & Saved View) */
.inline-photo-box {
    float: left;
    position: relative;
    width: 115px; /* Default chhoti width */
    min-width: 65px;
    max-width: 100%;
    margin: 4px 12px 6px 0; /* Right & bottom gap taaki bagal se text clean chale */
    background: #fff;
    padding: 4px 4px 10px 4px;
    border: 1px solid #e6dad5;
    border-radius: 3px;
    user-select: none;
    vertical-align: top;
}

.inline-photo-box img {
    width: 100%;
    height: auto;
    display: block;
    pointer-events: none;
    border-radius: 2px;
}

/* Remove (×) button on editor image */
.inline-photo-remove {
    position: absolute;
    top: -6px;
    right: -6px;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: var(--accent-rose);
    color: #fff;
    border: 1.5px solid #fff;
    font-size: 11px;
    line-height: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    z-index: 5;
}

/* Bottom-Right Corner Drag Handle for Resizing */
.inline-photo-resizer {
    position: absolute;
    right: -4px;
    bottom: -4px;
    width: 24px;  /* 16px se badhakar 24px kiya */
    height: 24px; /* 16px se badhakar 24px kiya */
    background: var(--accent-rose);
    color: #fff;
    border-radius: 50%;
    border: 1.5px solid #fff;
    cursor: nwse-resize;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    touch-action: none; /* Drag karte waqt page scroll na ho */
    z-index: 10;
}

/* Saved Page Flow Container */
.entry-rich-content {
    width: 100%;
    font-size: clamp(15px, 1.6vw, 19px);
    line-height: 26px;
    word-break: break-word;
    text-align: left;
}
.entry-rich-content::after,
.live-rich-editor::after {
    content: "";
    display: table;
    clear: both;
}
        
        
        .live-page-textarea::placeholder {
            color: rgba(115, 92, 86, 0.55);
            font-style: italic;
        }

        /* .page-photo-strip {
            width: 100%;
            display: flex;
            flex-wrap: wrap;
            gap: 5px;
            margin-bottom: 6px;
        } */
        .page-mini-polaroid {
            position: relative;
            width: 48px;
            height: 48px;
            background: #fff;
            padding: 3px 3px 7px 3px;
            box-shadow: 0 2px 5px rgba(0,0,0,0.22);
            border: 1px solid #e6dad5;
        }
        .page-mini-polaroid img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
        .page-mini-remove {
            position: absolute;
            top: -5px;
            right: -5px;
            width: 15px;
            height: 15px;
            border-radius: 50%;
            background: var(--accent-rose);
            color: #fff;
            border: none;
            font-size: 9px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
        }

        /* Half-Moon Floating Menu inside Workspace */
        .arc-menu-container {
            position: fixed;
            bottom: 24px;
            right: 24px;
            width: 54px;
            height: 54px;
            z-index: 300;
            transition: opacity 0.3s;
        }

        .arc-menu-container.hidden-while-writing {
            opacity: 0;
            pointer-events: none;
        }

        .arc-backdrop {
            position: fixed;
            inset: 0;
            background: rgba(15, 8, 7, 0.32);
            backdrop-filter: blur(2px);
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.35s ease;
            z-index: 290;
        }
        .arc-backdrop.open {
            opacity: 1;
            pointer-events: auto;
        }

        .arc-main-btn {
            position: relative;
            width: 54px;
            height: 54px;
            border-radius: 50%;
            border: 2px solid #f7e6e0;
            background: linear-gradient(135deg, var(--accent-copper) 0%, var(--accent-rose) 100%);
            color: #ffffff;
            cursor: pointer;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.65);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 305;
            transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.3s;
        }

        .arc-main-btn svg.lucide {
            width: 24px;
            height: 24px;
        }

        .arc-menu-container.open .arc-main-btn {
            transform: rotate(45deg);
            background: var(--primary-dark);
            color: var(--accent-soft);
            border-color: var(--accent-copper);
        }

        .arc-item {
            position: absolute;
            top: 4px;
            left: 4px;
            width: 46px;
            height: 46px;
            border-radius: 50%;
            border: 1.5px solid var(--accent-copper);
            background: var(--primary-dark);
            color: #fdf8f5;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 6px 18px rgba(0, 0, 0, 0.6);
            opacity: 0;
            pointer-events: none;
            transform: translate(0, 0) scale(0.4);
            transition: transform 0.42s cubic-bezier(0.34, 1.56, 0.64, 1),
                        opacity 0.3s ease,
                        background 0.2s ease;
            z-index: 301;
        }

        .arc-item:hover {
            background: var(--accent-rose);
            color: #ffffff;
            border-color: #f7e6e0;
        }

        .arc-item::before {
            content: attr(data-label);
            position: absolute;
            right: 54px;
            background: rgba(34, 20, 18, 0.94);
            color: #fdf8f5;
            border: 1px solid rgba(230, 203, 194, 0.4);
            padding: 4px 11px;
            border-radius: 20px;
            font-family: 'Playfair Display', serif;
            font-size: 11px;
            white-space: nowrap;
            opacity: 0;
            pointer-events: none;
            transform: translateX(6px);
            transition: 0.25s ease;
        }

        .arc-menu-container.open .arc-item::before {
            opacity: 1;
            transform: translateX(0);
        }

        .arc-menu-container.open .arc-item {
            opacity: 1;
            pointer-events: auto;
        }

        .arc-menu-container.open .arc-item.item-change {
            transform: translate(-12px, -98px) scale(1);
            transition-delay: 0.03s;
        }

       .arc-menu-container.open .arc-item.item-add {
    transform: translate(-58px, -42px) scale(1);
    transition-delay: 0.09s;
} 

       .arc-menu-container.open .arc-item.item-exit {
    transform: translate(-68px, 19px) scale(1);
    transition-delay: 0.15s;
}

     .arc-menu-container.open .arc-item.item-change {
    transform: translate(-2px, -93px) scale(1);
    transition-delay: 0.03s;
}
        .arc-menu-container.read-only.open .arc-item.item-exit {
            transform: translate(-92px, -24px) scale(1);
        }

        .book-stage {
            display: flex;
            justify-content: center;
            align-items: center;
            width: 100%;
            height: 100vh;
            perspective: 1800px;
            user-select: none;
        }

        .book-content {
            width: 32vw;
            min-width: 280px;
            max-width: 440px;
            aspect-ratio: 1 / 1.42;
            position: relative;
            transition: transform 1.1s cubic-bezier(0.25, 1, 0.5, 1);
            transform-style: preserve-3d;
        }

        .book {
            position: absolute;
            width: 100%;
            height: 100%;
            transform-style: preserve-3d;
            transform-origin: left;
            cursor: pointer;
            transition: transform 1.1s cubic-bezier(0.4, 0.0, 0.2, 1);
        }

        .face-front, .face-back {
            width: 100%;
            height: 100%;
            background-color: #fbf7f4;
            background-image: linear-gradient(90deg, rgba(0,0,0,0.06) 0%, transparent 6%, transparent 94%, rgba(0,0,0,0.06) 100%);
            padding: 24px 20px;
            position: absolute;
            top: 0;
            left: 0;
            backface-visibility: hidden;
            display: flex;
            flex-direction: column;
            align-items: stretch;
            text-align: left;
            border-radius: 2px 8px 8px 2px;
            color: #2b2b2b;
            overflow: hidden;
        }

        .face-front { box-shadow: inset 12px 0px 20px -10px rgba(0,0,0,0.3), 2px 2px 10px rgba(0,0,0,0.2); transform: rotateY(0deg); }
        .face-back { transform: rotateY(180deg); box-shadow: inset -12px 0px 20px -10px rgba(0,0,0,0.3), -2px 2px 10px rgba(0,0,0,0.2); border-radius: 8px 2px 2px 8px; }

        .cover-front, .cover-back {
            background-color: var(--primary-dark);
            background-size: cover;
            background-position: center;
            color: var(--accent-soft);
            border: 2px solid #160b09;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            padding: 30px;
            text-align: center;
        }

        .cover-overlay-box {
            background: rgba(28, 15, 12, 0.78);
            backdrop-filter: blur(3px);
            padding: 20px 18px;
            border-radius: 8px;
            border: 1.5px solid var(--accent-copper);
            width: 90%;
            display: none;
        }

        .cover-title { font-family: 'Playfair Display', serif; font-size: clamp(20px, 2.5vw, 30px); font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: var(--accent-soft); margin-bottom: 8px; }
        .cover-author { font-family: 'Lora', serif; font-style: italic; font-size: clamp(12px, 1.3vw, 15px); color: #fdf8f5; }

        .dedication-card {
            border: 1.5px dashed rgba(158, 71, 54, 0.45);
            border-radius: 12px;
            padding: 20px 16px;
            background: rgba(255, 255, 255, 0.58);
            width: 100%;
            margin: auto 0;
            text-align: center;
        }
        .dedication-owner {
            font-family: 'Playfair Display', serif;
            font-size: clamp(13px, 1.4vw, 16px);
            font-weight: 700;
            color: var(--primary-dark);
            margin-bottom: 10px;
        }
        .dedication-divider {
            width: 40px;
            height: 1.5px;
            background: var(--accent-rose);
            margin: 0 auto 12px auto;
        }
        .dedication-msg {
            font-family: 'Caveat', cursive;
            font-size: clamp(17px, 1.8vw, 21px);
            line-height: 1.35;
            color: var(--primary-mid);
        }

        .entry-date {
            width: 100%;
            font-size: 11px;
            color: var(--accent-rose);
            font-weight: 600;
            border-bottom: 1px dashed rgba(158, 71, 54, 0.35);
            padding-bottom: 4px;
            margin-bottom: 6px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .entry-date span {
            display: inline-flex;
            align-items: center;
            gap: 4px;
        }
        .entry-date svg.lucide {
            width: 11px;
            height: 11px;
        }

        .entry-title {
            width: 100%;
            font-family: 'Playfair Display', serif;
            font-size: clamp(15px, 1.9vw, 19px);
            color: var(--primary-dark);
            margin-bottom: 6px;
            font-weight: 700;
            text-align: left;
        }

        .polaroid-frame {
            background: #fff;
            padding: 5px 5px 12px 5px;
            transform: rotate(-1deg);
            margin: 4px auto 8px auto;
            max-width: 82%;
            border: 1px solid #e6dad5;
        }
        .polaroid-frame img {
            width: 100%;
            max-height: 125px;
            object-fit: cover;
            display: block;
        }

        .polaroid-collage {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 6px;
            margin: 4px 0 8px 0;
        }
        .polaroid-collage .polaroid-item {
            background: #fff;
            padding: 4px 4px 9px 4px;
            box-shadow: 0 2px 6px rgba(0,0,0,0.2);
            border: 1px solid #e6dad5;
        }
        .polaroid-collage .polaroid-item:nth-child(odd) { transform: rotate(-1.5deg); }
        .polaroid-collage .polaroid-item:nth-child(even) { transform: rotate(1.5deg); }
        .polaroid-collage .polaroid-item img {
            width: 100%;
            height: 75px;
            object-fit: cover;
            display: block;
        }

.page-scroll-body {
    width: 100%;
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    touch-action: pan-y;
    overscroll-behavior: contain;
    padding-right: 4px;
    padding-bottom: 18px;
    display: block; /* flex ki jagah block karna zaroori hai */
    text-align: left;
    position: relative;
    z-index: 5;
}
        .page-scroll-body::-webkit-scrollbar { width: 3px; }
        .page-scroll-body::-webkit-scrollbar-thumb { background: rgba(158, 71, 54, 0.45); border-radius: 3px; }

        .entry-text {
            width: 100%;
            font-size: clamp(15px, 1.6vw, 19px);
            line-height: 26px;
            white-space: pre-wrap;
            word-break: break-word;
            text-align: left;
        }

        .page-num {
            width: 100%;
            font-size: 11px;
            text-align: center;
            padding-top: 6px;
            margin-top: auto;
            color: #735c56;
            flex-shrink: 0;
        }

        .last-seen-pill {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    background: #f5e6e1;
    color: var(--accent-rose);
    border: 1px solid var(--accent-soft);
    border-radius: 20px;
    padding: 4px 12px;
    font-size: 9px;
    font-weight: 600;
    margin-bottom: 14px;
}
.last-seen-pill svg.lucide {
    width: 12px;
    height: 12px;
}

.form-control:focus {
    color: none;
    background-color: none;
    border-color: #d4beb6;
    outline: 0;
    box-shadow: none;
}

.ink-picker-label {
    position: relative;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: 2px solid #f7e6e0;
    cursor: pointer;
    background-color: #222222;
    box-shadow: 0 2px 6px rgba(0,0,0,0.4);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.2s;
    flex-shrink: 0;
}
.ink-picker-label:hover {
    transform: scale(1.1);
}
.ink-picker-label input[type="color"] {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
}


/* Highlighter Color Picker Button */
.highlighter-picker-label {
    position: relative;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: 2px solid #f7e6e0;
    cursor: pointer;
    background-color: #e63946;
    color: #ffffff;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.4);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.2s;
    flex-shrink: 0;
}

.highlighter-picker-label:hover {
    transform: scale(1.1);
}

.highlighter-picker-label svg.lucide {
    width: 14px;
    height: 14px;
    pointer-events: none;
}

.highlighter-picker-label input[type="color"] {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
}

/* Smooth Marker Look for Highlighted Words (Editor & Saved Page) */
.live-rich-editor .highlighted-word,
.entry-rich-content .highlighted-word {
    font-weight: 700 !important;
    background: transparent !important;
}
        /* ==========================================
           8. RESPONSIVE MOBILE VIEW FIXES
           ========================================== */
        @media screen and (max-width: 768px) {
            .shelf-book-item { width: 46px; height: 190px; }
            .fab-create-notebook span { display: none; }
            .fab-create-notebook { padding: 15px; border-radius: 50%; }

            /* Clean Compact Mobile Writing Toolbar */
            .live-write-toolbar {
                width: 94vw;
                border-radius: 16px;
                padding: 8px 10px;
                gap: 6px;
                top: 10px;
            }
            .toolbar-select {
                font-size: 11px;
                padding: 4px 8px;
                max-width: 115px;
            }
            .toolbar-btn-icon {
                padding: 9px 9px;
                font-size: 11px;
            }
            .live-write-toolbar .top-btn {
                padding: 9px 9px;
                font-size: 11px;
            }
        }

        @media screen and (max-width: 600px) {
            .book-stage {
                align-items: center;
                padding-top: 55px;
            }
            .book-content {
                width: 47vw;
                min-width: 155px;
                aspect-ratio: 1 / 1.55;
            }
            .face-front, .face-back {
                padding: 12px 9px;
            }
            .entry-date {
                font-size: 9px;
                flex-wrap: wrap;
                gap: 2px;
            }
            .live-title-input, .entry-title {
                font-size: 14px;
            }
            /* .live-page-textarea, .entry-text {
                font-size: 16px !important;
                line-height: 1;
            } */

            .live-rich-editor, .entry-rich-content, .entry-text {
    font-size: 16px !important;
    line-height: 1.35;
}
            .dedication-msg { font-size: 0.85rem; line-height: 1.15; }
            .dedication-owner { font-size: 0.78rem; }
            .dedication-card { padding: 12px 8px; }
            
.shelf-book-item {
    width: 40px;
    height: 165px !important;
}

.spine-title {
    font-size: 0.6rem;
}
.shelf-row {
    min-height: 200px;
  
}
    .fab-create-notebook {
        padding: 11px;
    }
    .blogstext{
        font-size: 0.9rem;
        line-height: 1.1;
    }
    .last-seen-pill {
    font-size: 8px;
 
}
.btn-custom {
    font-size: 10px;
  
}


        }
   
