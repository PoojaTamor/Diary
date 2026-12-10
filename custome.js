const firebaseConfig = {
    apiKey: "AIzaSyDChpH4MY9-4rkVNtEtJPmQWiq-QXVPZEE",
    authDomain: "your-notebook-28685.firebaseapp.com",
    projectId: "your-notebook-28685",
    storageBucket: "your-notebook-28685.firebasestorage.app",
    messagingSenderId: "823859388976",
    appId: "1:823859388976:web:1ee0ce50a483583a09c3f5",
    measurementId: "G-CBTQF5E49H"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

const defaultVercelBooks = [
    {
        id: "vb-hey-mr",
        title: "Hey Mister",
        author: "Pooja Tamor",
        color: "linear-gradient(135deg, #4a1c17, #1f0a08)",
        height: 216,
        vercelUrl: "https://hey-mr.vercel.app"
    },
    {
        id: "vb-3d-story-3",
        title: "3D Story Book",
        author: "Pooja Tamor",
        color: "linear-gradient(135deg, #1d3557, #0b132b)",
        height: 222,
        vercelUrl: "https://3d-story-book3.vercel.app"
    }
];

let vercelBooks = [...defaultVercelBooks];

const spineColors = [
    "linear-gradient(135deg, #472721, #1c0f0c)",
    "linear-gradient(135deg, #6e2d23, #2c120e)",
    "linear-gradient(135deg, #3b231e, #170d0b)",
    "linear-gradient(135deg, #7a3b2e, #331610)",
    "linear-gradient(135deg, #522922, #210f0c)"
];

let allNotebooks = [];
let selectedBookToUnlock = null;
let activePulledElement = null;
let currentUser = null;
let isReadOnlyViewer = false;
let diaryEntries = [];
let currentFlipped = 0;
let timeouts = [];
let unsubscribeMoments = null;

let regFrontImg = "", regBackImg = "";
let editFrontImg = "", editBackImg = "";
let momentPhotosBase64 = [];
let selectedInk = "#222222";
let isLiveWritingMode = false;
let savedEditorRange = null;

// --- NEW FEATURES STATE ---
let isFlipSoundEnabled = true;
let selectedMood = '😄 Happy';
let autoLockMinutes = 2;
let idleTimeoutId = null;
let isNightLampOn = false;
let atmosphereMode = 'off'; // 'off' | 'stars' | 'fireflies' | 'rain'
let isPenSoundEnabled = true;
let currentSecretNote = "";
let currentVoiceNoteBase64 = "";
let mediaRecorder = null;
let audioChunks = [];
let isRecordingVoiceNote = false;
let voiceRecordTimer = null;
let activeStickerAudio = null;

lucide.createIcons();
renderVercelBooksShelf();

db.collection("notebooks").orderBy("createdAt", "desc").onSnapshot((snapshot) => {
    allNotebooks = [];
    snapshot.forEach((doc) => {
        allNotebooks.push({ id: doc.id, ...doc.data() });
    });
    renderNotebooksShelf();
});

db.collection("storybooks").orderBy("createdAt", "asc").onSnapshot((snapshot) => {
    const extraBooks = [];
    snapshot.forEach((doc) => {
        extraBooks.push({ id: doc.id, ...doc.data() });
    });
    vercelBooks = [...defaultVercelBooks, ...extraBooks];
    renderVercelBooksShelf();
});

window.onload = async () => {
    lucide.createIcons();
    const urlParams = new URLSearchParams(window.location.search);
    const sharedEmail = urlParams.get('diary');

    if (sharedEmail) {
        const doc = await db.collection("notebooks").doc(sharedEmail.toLowerCase()).get();
        if (doc.exists) {
            currentUser = doc.data();
            isReadOnlyViewer = true;
            openDiaryWorkspace();
        } else {
            alert("This diary link is invalid or may have expired.");
        }
    }
};

// --- RENDER UPPER SHELF (PERSONAL NOTEBOOKS) ---
function renderNotebooksShelf() {
    const shelf = document.getElementById('notebooksShelf');
    document.getElementById('totalNotebooksCount').innerText = allNotebooks.length;
    shelf.innerHTML = '';

    if (allNotebooks.length === 0) {
        shelf.innerHTML = `<p style="color:var(--accent-soft); font-size:13px; margin:auto 0;">No diaries created yet. Use the <b>'+'</b> button in the bottom corner to add one.</p>`;
        return;
    }

    allNotebooks.forEach((book, idx) => {
        const item = document.createElement('div');
        item.className = 'shelf-book-item';
        const heights = [208, 218, 212, 222, 205];
        item.style.height = `${heights[idx % heights.length]}px`;

        if (book.frontCover) {
            item.style.backgroundImage = `url('${book.frontCover}')`;
        } else {
            item.style.background = spineColors[idx % spineColors.length];
        }

        item.setAttribute('title', `${book.title} (By ${book.name}) — Locked`);
        item.innerHTML = `
            <div class="book-pages-top"></div>
            ${book.frontCover ? '<div class="spine-overlay-tint"></div>' : ''}
            <span class="spine-title">${book.title}</span>
        `;

        item.onclick = () => pullNotebookAndPromptPin(book, item);
        shelf.appendChild(item);
    });

    lucide.createIcons();
}

function pullNotebookAndPromptPin(book, element) {
    if (activePulledElement) return;
    activePulledElement = element;
    element.classList.add('pulling-out');

    setTimeout(() => {
        promptBookPin(book);
        element.classList.remove('pulling-out');
        activePulledElement = null;
    }, 520);
}

// --- RENDER LOWER SHELF (VERCEL STORYBOOKS) ---
function renderVercelBooksShelf() {
    const shelf = document.getElementById('vercelBooksShelf');
    document.getElementById('totalVercelBooksCount').innerText = vercelBooks.length;
    shelf.innerHTML = '';

    const heights = [216, 222, 210, 218, 206];

    vercelBooks.forEach((vBook, idx) => {
        const item = document.createElement('div');
        item.className = 'shelf-book-item';
        item.style.background = vBook.color || spineColors[idx % spineColors.length];
        item.style.height = `${vBook.height || heights[idx % heights.length]}px`;
        item.setAttribute('title', `${vBook.title} — Tap to read`);

        item.innerHTML = `
            <div class="book-pages-top"></div>
            <span class="spine-title">${vBook.title}</span>
            <span class="spine-open-badge" title="Read Story Book"><i data-lucide="book-open"></i></span>
        `;

        item.onclick = () => pullAndOpenVercelBook(vBook, item);
        shelf.appendChild(item);
    });

    lucide.createIcons();
}

function pullAndOpenVercelBook(vBook, element) {
    if (activePulledElement) return;
    activePulledElement = element;
    element.classList.add('pulling-out');

    const iframe = document.getElementById('vercelBookIframe');
    const extLink = document.getElementById('vercelExternalLink');
    
    iframe.src = vBook.vercelUrl;
    extLink.href = vBook.vercelUrl;

    setTimeout(() => {
        document.getElementById('libraryScreen').classList.add('hidden');
        document.getElementById('vercelBookWorkspace').classList.add('active');
        element.classList.remove('pulling-out');
        activePulledElement = null;
        lucide.createIcons();
    }, 600);
}

function closeVercelBookWorkspace() {
    document.getElementById('vercelBookWorkspace').classList.remove('active');
    document.getElementById('libraryScreen').classList.remove('hidden');
    document.getElementById('vercelBookIframe').src = "";
}

// --- ADD NEW VERCEL STORYBOOK MODAL ---
function openAddStoryModal() {
    document.getElementById('addStoryModal').classList.add('active');
}

function closeAddStoryModal() {
    document.getElementById('addStoryModal').classList.remove('active');
}

async function saveVercelStoryBook() {
    const title = document.getElementById('storyTitle').value.trim();
    const author = document.getElementById('storyAuthor').value.trim() || "Pooja Tamor";
    let url = document.getElementById('storyUrl').value.trim();
    const color = document.getElementById('storyColor').value;

    if (!title || !url) {
        alert("Please enter both Book Title and Vercel URL!");
        return;
    }

    if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
    }

    const btn = document.getElementById('saveStoryBtn');
    btn.innerText = "Adding...";
    btn.disabled = true;

    try {
        await db.collection("storybooks").add({
            title,
            author,
            vercelUrl: url,
            color,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        document.getElementById('storyTitle').value = '';
        document.getElementById('storyUrl').value = '';
        closeAddStoryModal();
    } catch (err) {
        alert("Error adding book: " + err.message);
    } finally {
        btn.innerText = "Add to Shelf";
        btn.disabled = false;
    }
}

// --- HALF-MOON ARC MENU CONTROLS ---
function toggleArcMenu() {
    const menu = document.getElementById('arcMenuContainer');
    const backdrop = document.getElementById('arcBackdrop');
    const isOpen = menu.classList.toggle('open');
    backdrop.classList.toggle('open', isOpen);
}

function closeArcMenu() {
    document.getElementById('arcMenuContainer').classList.remove('open');
    document.getElementById('arcBackdrop').classList.remove('open');
}

function handleArcAction(action) {
    closeArcMenu();
    if (action === 'cover') openCoverModal();
    else if (action === 'add') startLiveOnPageWriting();
    else if (action === 'settings') openSettingsModal();
    else if (action === 'exit') backToLibrary();
}

// --- PIN UNLOCK ---
function promptBookPin(book) {
    selectedBookToUnlock = book;
    document.getElementById('pinModalTitle').innerText = book.title;
    document.getElementById('pinModalAuthor').innerText = `${book.name} enter PIN `;
    
    const lastSeenEl = document.getElementById('lastSeenText');
    lastSeenEl.innerText = book.lastOpened 
        ? `Last opened: ${book.lastOpened}` 
        : `Last opened: Never`;

    document.getElementById('unlockPinInput').value = '';
    document.getElementById('pinModal').classList.add('active');
    lucide.createIcons();
    setTimeout(() => document.getElementById('unlockPinInput').focus(), 100);
}

function closePinModal() {
    document.getElementById('pinModal').classList.remove('active');
    selectedBookToUnlock = null;
}

async function verifyBookPin() {
    const enteredPin = document.getElementById('unlockPinInput').value.trim();
    if (!selectedBookToUnlock) return;

    if (enteredPin === selectedBookToUnlock.pin) {
        const now = new Date();
        const dateStr = getShortFormattedDate(now);
        const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        const lastOpenedStr = `${dateStr} • ${timeStr}`;

        try {
            await db.collection("notebooks").doc(selectedBookToUnlock.email).update({
                lastOpened: lastOpenedStr
            });
            selectedBookToUnlock.lastOpened = lastOpenedStr;
        } catch (err) {
            console.error("Last seen update failed:", err);
        }

        currentUser = selectedBookToUnlock;
        isReadOnlyViewer = false;
        closePinModal();
        openDiaryWorkspace();
    } else {
        alert("Incorrect PIN! Please enter the correct PIN.");
        document.getElementById('unlockPinInput').value = '';
    }
}

document.getElementById('unlockPinInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') verifyBookPin();
});

// --- CREATE NOTEBOOK ---
function openCreateModal() { document.getElementById('createModal').classList.add('active'); }
function closeCreateModal() { document.getElementById('createModal').classList.remove('active'); }

function processCoverImage(event, target) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            const canvas = document.createElement('canvas');
            canvas.width = 460;
            canvas.height = 650;
            canvas.getContext('2d').drawImage(img, 0, 0, 460, 650);

            const compressed = canvas.toDataURL('image/jpeg', 0.72);
            if (target === 'front') { regFrontImg = compressed; showMiniPreview('previewRegFront', compressed); }
            else if (target === 'back') { regBackImg = compressed; showMiniPreview('previewRegBack', compressed); }
            else if (target === 'editFront') { editFrontImg = compressed; showMiniPreview('previewEditFront', compressed); }
            else if (target === 'editBack') { editBackImg = compressed; showMiniPreview('previewEditBack', compressed); }
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function showMiniPreview(id, src) {
    const el = document.getElementById(id);
    el.src = src;
    el.style.display = 'block';
}

async function createNotebook() {
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim().toLowerCase();
    const phone = document.getElementById('regPhone').value.trim();
    const title = document.getElementById('regTitle').value.trim() || `${name}'s Diary`;
    const pin = document.getElementById('regPin').value.trim();

    if (!name || !email || !phone || !pin) {
        alert("Kripya Name, Email, Phone Number aur Secret PIN zaroor bharein!");
        return;
    }

    const btn = document.getElementById('createBtn');
    btn.innerText = "Creating...";
    btn.disabled = true;

    try {
        const docRef = db.collection("notebooks").doc(email);
        const existing = await docRef.get();
        if (existing.exists) {
            alert("A notebook linked to this email is already on your shelf!");
            btn.innerText = "Create & Open";
            btn.disabled = false;
            return;
        }

        const userData = {
            name, email, phone, title, pin,
            autoLockMinutes: 2,
            frontCover: regFrontImg,
            backCover: regBackImg,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        };

        await docRef.set(userData);
        currentUser = userData;
        isReadOnlyViewer = false;
        closeCreateModal();
        openDiaryWorkspace();
    } catch (err) {
        alert("Error: " + err.message);
    } finally {
        btn.innerText = "Create & Open";
        btn.disabled = false;
    }
}

// --- OPEN 3D WORKSPACE ---
function openDiaryWorkspace() {
    preloadAllDiarySounds();
    document.getElementById('libraryScreen').classList.add('hidden');
    document.getElementById('workspaceWrapper').classList.add('active');
    closeArcMenu();

    const arcMenu = document.getElementById('arcMenuContainer');
    const arcAddBtn = document.getElementById('arcAddBtn');
    const arcChangeBtn = document.getElementById('arcChangeBtn');
    const arcSettingsBtn = document.getElementById('arcSettingsBtn');

    if (isReadOnlyViewer) {
        arcAddBtn.style.display = 'none';
        arcChangeBtn.style.display = 'none';
        if (arcSettingsBtn) arcSettingsBtn.style.display = 'none';
        arcMenu.classList.add('read-only');
    } else {
        arcAddBtn.style.display = 'flex';
        arcChangeBtn.style.display = 'flex';
        if (arcSettingsBtn) arcSettingsBtn.style.display = 'flex';
        arcMenu.classList.remove('read-only');
        autoLockMinutes = currentUser.autoLockMinutes !== undefined ? currentUser.autoLockMinutes : 2;
        startAutoLockWatcher();
    }

    if (unsubscribeMoments) unsubscribeMoments();

    unsubscribeMoments = db.collection("notebooks").doc(currentUser.email).collection("moments")
        .orderBy("createdAt", "asc")
        .onSnapshot((snapshot) => {
            diaryEntries = [];
            snapshot.forEach((doc) => diaryEntries.push(doc.data()));
            if (!isLiveWritingMode) {
                renderBook();
            }
        });
}

function backToLibrary() {
    stopAutoLockWatcher();
    stopAllAmbientAudio();
    cancelLiveWriting();
    closeArcMenu();
    closeAmbientMenu();
    closeMoodModal();
    if (unsubscribeMoments) unsubscribeMoments();
    currentUser = null;
    isReadOnlyViewer = false;
    if (window.location.search) {
        window.history.replaceState({}, document.title, window.location.pathname);
    }
    document.getElementById('workspaceWrapper').classList.remove('active');
    document.getElementById('libraryScreen').classList.remove('hidden');
}

// --- RENDER 3D BOOK ---
function renderBook() {
    const container = document.getElementById('flip-container');
    container.innerHTML = '';
    currentFlipped = 0;
    timeouts = [];

    const frontStyle = currentUser.frontCover 
        ? `background-image: url('${currentUser.frontCover}');` 
        : `background: radial-gradient(circle at center, #472721 0%, #1c0f0c 100%);`;

    const backStyle = currentUser.backCover 
        ? `background-image: url('${currentUser.backCover}');` 
        : `background: radial-gradient(circle at center, #472721 0%, #1c0f0c 100%);`;

    const frontLeaf = document.createElement('div');
    frontLeaf.className = 'book';
    frontLeaf.innerHTML = `
        <div class="face-front cover-front" style="${frontStyle}">
            <div class="cover-overlay-box">
                <div class="cover-title">${currentUser.title}</div>
                <div class="cover-author">By ${currentUser.name}</div>
            </div>
        </div>
        <div class="face-back" style="justify-content:center; align-items:center; text-align:center;">
            <p style="font-style:italic; color:#735c56;" class="blogstext">"This notebook belongs to ${currentUser.name}"</p>
        </div>
    `;
    container.appendChild(frontLeaf);

    if (diaryEntries.length === 0) {
        const emptyLeaf = document.createElement('div');
        emptyLeaf.className = 'book';
        emptyLeaf.innerHTML = `
            <div class="face-front">
                <div class="dedication-card">
                    <p class="dedication-owner">Dear ${currentUser.name},</p>
                    <div class="dedication-divider"></div>
                    <p class="dedication-msg">
                        "Share your best, worst, and truest moments with me. I promise to be your closest confidant and keep every memory safe within my pages forever."
                    </p>
                </div>
                <span class="page-num">1</span>
            </div>
            <div class="face-back">
                <div style="margin:auto; text-align:center; color:#9e8b85; font-style:italic;">~ Blank Page ~</div>
                <span class="page-num">2</span>
            </div>
        `;
        container.appendChild(emptyLeaf);
    } else {
        for (let i = 0; i < diaryEntries.length; i += 2) {
            const leaf = document.createElement('div');
            leaf.className = 'book';
            const e1 = diaryEntries[i];
            const e2 = diaryEntries[i + 1];

            const frontHTML = buildPageHTML(e1, i + 1);
            const backHTML = e2 
                ? buildPageHTML(e2, i + 2) 
                : `<div style="margin:auto; text-align:center; color:#9e8b85; font-style:italic;">~ Blank Page ~</div><span class="page-num">${i + 2}</span>`;

            leaf.innerHTML = `<div class="face-front">${frontHTML}</div><div class="face-back">${backHTML}</div>`;
            container.appendChild(leaf);
        }
    }

    const backLeaf = document.createElement('div');
    backLeaf.className = 'book';
    backLeaf.innerHTML = `
        <div class="face-front"></div>
        <div class="face-back cover-back" style="${backStyle}">
            ${!currentUser.backCover ? '<div style="color:var(--accent-soft); display:flex; gap:10px;"><i data-lucide="sparkles"></i></div>' : ''}
        </div>
    `;
    container.appendChild(backLeaf);

    const maxPages = Math.max(1, diaryEntries.length);
    document.getElementById('pageInput').max = maxPages;
    document.getElementById('pageInput').placeholder = `Page 1-${maxPages}`;

    lucide.createIcons();
    attachFlipEvents();
    updateCentering();
}

function getShortFormattedDate(dateObj) {
    const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
    const dd = String(dateObj.getDate()).padStart(2, '0');
    const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
    const yyyy = dateObj.getFullYear();
    return `${dayName}, ${dd}-${mm}-${yyyy}`;
}

function buildPageHTML(entry, num) {
    const parsedOldDate = new Date(entry.date);
    const displayDate = (!isNaN(parsedOldDate) && entry.date && entry.date.includes(',')) 
        ? getShortFormattedDate(parsedOldDate) 
        : entry.date;

    const fontFam = entry.fontFamily || "'Caveat', cursive";
    const inkCol = entry.inkColor || "#222222";
    const fontSize = fontFam.includes('Lora') ? '15px' : '20px';

    const moodHTML = entry.mood
        ? `<span class="saved-mood-icon" title="${entry.mood}">${entry.mood.split(' ')[0]}</span>`
        : '';

    const voiceStickerHTML = entry.voiceNote
        ? `<button type="button" class="voice-recorder-sticker" onclick="toggleVoiceStickerPlay(event, this)" data-audio="${entry.voiceNote}">
               <span class="rec-play-circle"><i data-lucide="play"></i></span>
               <span class="rec-reels-box">
                   <span class="reel-wheel"></span>
                   <span class="reel-wheel"></span>
               </span>
               <span class="rec-wave-bars"><i></i><i></i><i></i><i></i></span>
               <span class="rec-label">Voice Note</span>
           </button>`
        : '';

    const envelopeHTML = entry.secretNote
        ? `<button type="button" class="page-envelope-btn" onclick="openSavedSecretNote(event, ${num - 1})" title="Open Secret Note">
               <i data-lucide="mail"></i>
           </button>`
        : '';

    if (entry.richHTML) {
        return `
            <div class="entry-date">
                <span><i data-lucide="calendar"></i> ${displayDate}</span>
                <span class="entry-time-mood">
                    <span><i data-lucide="clock"></i> ${entry.time}</span>
                    ${moodHTML}
                </span>
            </div>
            <div class="entry-title" style="font-family:${fontFam}; color:${inkCol};">${entry.title}</div>
            ${voiceStickerHTML}
            <div class="page-scroll-body">
                <div class="entry-rich-content" style="font-family:${fontFam}; color:${inkCol}; font-size:${fontSize};">${entry.richHTML}</div>
            </div>
            ${envelopeHTML}
            <span class="page-num">${num}</span>
        `;
    }

    const photos = (entry.images && entry.images.length > 0)
        ? entry.images
        : (entry.image ? [entry.image] : []);

    let photosHTML = '';
    if (photos.length === 1) {
        photosHTML = `<div class="polaroid-frame"><img src="${photos[0]}"></div>`;
    } else if (photos.length > 1) {
        const items = photos.map(src => `<div class="polaroid-item"><img src="${src}"></div>`).join('');
        photosHTML = `<div class="polaroid-collage">${items}</div>`;
    }

    return `
        <div class="entry-date">
            <span><i data-lucide="calendar"></i> ${displayDate}</span>
            <span class="entry-time-mood">
                <span><i data-lucide="clock"></i> ${entry.time}</span>
                ${moodHTML}
            </span>
        </div>
        <div class="entry-title" style="font-family:${fontFam}; color:${inkCol};">${entry.title}</div>
        ${voiceStickerHTML}
        <div class="page-scroll-body">
            ${photosHTML}
            <div class="entry-text" style="font-family:${fontFam}; color:${inkCol}; font-size:${fontSize};">${entry.text}</div>
        </div>
        ${envelopeHTML}
        <span class="page-num">${num}</span>
    `;
}

function updateAllZIndexes() {
    const books = document.querySelectorAll('.book');
    const total = books.length;
    books.forEach((book, i) => {
        const front = book.querySelector('.face-front');
        const back = book.querySelector('.face-back');

        if (i < currentFlipped) {
            book.style.zIndex = i + 1;
            book.style.pointerEvents = (i === currentFlipped - 1) ? 'auto' : 'none';
            if (front) front.style.pointerEvents = 'none';
            if (back) back.style.pointerEvents = (i === currentFlipped - 1) ? 'auto' : 'none';
        } else {
            book.style.zIndex = total - i;
            book.style.pointerEvents = (i === currentFlipped) ? 'auto' : 'none';
            if (front) front.style.pointerEvents = (i === currentFlipped) ? 'auto' : 'none';
            if (back) back.style.pointerEvents = 'none';
        }
    });
}

function attachFlipEvents() {
    const books = document.querySelectorAll('.book');
    books.forEach((book, i) => {
        let startY = 0;
        let isScrolling = false;

        const scrollAreas = book.querySelectorAll('.page-scroll-body');
        scrollAreas.forEach((area) => {
            let touchStartY = 0;
            let startScrollTop = 0;

            area.addEventListener('touchstart', (e) => {
                if (e.touches.length > 0) {
                    touchStartY = e.touches[0].clientY;
                    startScrollTop = area.scrollTop;
                    isScrolling = false;
                }
            }, { passive: true });

            area.addEventListener('touchmove', (e) => {
                if (e.touches.length > 0 && area.scrollHeight > area.clientHeight) {
                    const diff = touchStartY - e.touches[0].clientY;
                    if (Math.abs(diff) > 3) {
                        isScrolling = true;
                        e.preventDefault();
                        e.stopPropagation();
                        area.scrollTop = startScrollTop + diff;
                    }
                }
            }, { passive: false });
        });

        book.onpointerdown = (e) => {
            startY = e.clientY;
            isScrolling = false;
        };

        book.onpointermove = (e) => {
            if (Math.abs(e.clientY - startY) > 6) {
                isScrolling = true;
            }
        };

        book.onclick = (e) => {
            if (isLiveWritingMode) return;
            if (isScrolling) return;
            if (i === currentFlipped || i === currentFlipped - 1) flipLeaf(i);
        };
    });
    updateAllZIndexes();
}

function updateCentering() {
    const container = document.getElementById('flip-container');
    const total = document.querySelectorAll('.book').length;
    const halfWidth = Math.round(container.offsetWidth / 2);
    const fullWidth = Math.round(container.offsetWidth);

    if (currentFlipped === 0) container.style.transform = 'translateX(0px)';
    else if (currentFlipped === total) container.style.transform = `translateX(${fullWidth}px)`;
    else container.style.transform = `translateX(${halfWidth}px)`;
}

function flipLeaf(index) {
    playPageFlipSound();
    const books = document.querySelectorAll('.book');
    const total = books.length;
    const book = books[index];
    const isOpening = (index === currentFlipped);

    if (timeouts[index]) clearTimeout(timeouts[index]);
    if (book._settleTimer) clearTimeout(book._settleTimer);
    book.style.zIndex = total + 20;

    if (isOpening) {
        book.classList.remove('settled-left');
        book.style.transform = 'rotateY(-180deg)';
        currentFlipped++;
        timeouts[index] = setTimeout(() => { updateAllZIndexes(); }, 550);
        // Flip khatam hote hi 2D sharp mode mein settle karega
        book._settleTimer = setTimeout(() => {
            book.classList.add('settled-left');
        }, 1120);
    } else {
        // Wapas flip karne se pehle bina jhatke ke 3D position restore karega
        if (book.classList.contains('settled-left')) {
            book.style.transition = 'none';
            book.classList.remove('settled-left');
            book.style.transform = 'rotateY(-180deg)';
            void book.offsetWidth;
            book.style.transition = '';
        }
        book.style.transform = 'rotateY(0deg)';
        currentFlipped--;
        timeouts[index] = setTimeout(() => { updateAllZIndexes(); }, 550);
    }
    updateCentering();
}

function goToPage(customPage) {
    const val = customPage || parseInt(document.getElementById('pageInput').value);
    if (isNaN(val) || val < 1 || val > diaryEntries.length) {
        alert(`Enter a valid page number (1–${diaryEntries.length}).`);
        return;
    }
    let target = Math.floor(val / 2) + 1;
    if (target === currentFlipped) return;

    const steps = Math.abs(target - currentFlipped);
    const delay = steps > 1 ? 240 : 0;
    let count = 0;

    const timer = setInterval(() => {
        if (currentFlipped < target) flipLeaf(currentFlipped);
        else if (currentFlipped > target) flipLeaf(currentFlipped - 1);
        else clearInterval(timer);
        count++;
        if (count >= steps) clearInterval(timer);
    }, delay);
}

// ============================================================
// 7. CLEAN DIRECT ON-PAGE WRITING LOGIC
// ============================================================
document.addEventListener('selectionchange', () => {
    const editor = document.getElementById('liveRichEditor');
    const sel = window.getSelection();
    if (editor && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        if (editor.contains(range.commonAncestorContainer) && !range.collapsed) {
            savedEditorRange = range.cloneRange();
        }
    }
});

function saveCursorPosition() {
    const sel = window.getSelection();
    if (sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        const editor = document.getElementById('liveRichEditor');
        if (editor && editor.contains(range.commonAncestorContainer)) {
            savedEditorRange = range.cloneRange();
        }
    }
}

function startLiveOnPageWriting() {
    if (isLiveWritingMode) return;
    isLiveWritingMode = true;
    momentPhotosBase64 = [];
    savedEditorRange = null;
    currentSecretNote = "";
currentVoiceNoteBase64 = "";
document.getElementById('secretEnvBtn')?.classList.remove('active-tool');
document.getElementById('voiceNoteBtn')?.classList.remove('active-tool', 'listening');
    selectedMood = '😄 Happy';
    closeAmbientMenu();

    document.getElementById('normalTopBar').classList.add('hidden-while-writing');
    document.getElementById('arcMenuContainer').classList.add('hidden-while-writing');
    document.getElementById('liveWriteToolbar').classList.add('active');
    document.getElementById('workspaceWrapper').classList.add('writing-active');
warmUpPenAudio();

    const container = document.getElementById('flip-container');
    const now = new Date();
    const dateStr = getShortFormattedDate(now);
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const nextPageNum = diaryEntries.length + 1;

    const editorHTML = `
        <div class="entry-date">
            <span><i data-lucide="calendar"></i> ${dateStr}</span>
            <span class="entry-time-mood">
                <span><i data-lucide="clock"></i> ${timeStr}</span>
                <button type="button" id="liveMoodBtn" class="mood-trigger-btn" onclick="openMoodModal(event)" title="Select Mood">😄</button>
            </span>
        </div>
        <input type="text" id="livePageTitle" class="live-title-input" placeholder="Moment Title...">
        <div id="liveRichEditor" class="live-rich-editor" contenteditable="true" data-placeholder="Write your moment or add photos inline..."></div>
        <span class="page-num">${nextPageNum} (Editing...)</span>
    `;

    let targetLeafIndex = 1;
    const books = document.querySelectorAll('.book');

    if (diaryEntries.length === 0) {
        const firstInnerLeaf = books[1];
        const frontFace = firstInnerLeaf.querySelector('.face-front');
        frontFace.style.justifyContent = 'flex-start';
        frontFace.style.alignItems = 'stretch';
        frontFace.style.textAlign = 'left';
        frontFace.innerHTML = editorHTML;
        targetLeafIndex = 1;
    } else if (diaryEntries.length % 2 === 1) {
        const lastContentLeaf = books[books.length - 2];
        const backFace = lastContentLeaf.querySelector('.face-back');
        backFace.style.justifyContent = 'flex-start';
        backFace.style.alignItems = 'stretch';
        backFace.style.textAlign = 'left';
        backFace.innerHTML = editorHTML;
        targetLeafIndex = books.length - 1;
    } else {
        const backCoverLeaf = books[books.length - 1];
        const newLeaf = document.createElement('div');
        newLeaf.className = 'book';
        newLeaf.innerHTML = `
            <div class="face-front">${editorHTML}</div>
            <div class="face-back">
                <div style="margin:auto; text-align:center; color:#9e8b85; font-style:italic;">~ Blank Page ~</div>
                <span class="page-num">${nextPageNum + 1}</span>
            </div>
        `;
        container.insertBefore(newLeaf, backCoverLeaf);
        attachFlipEvents();
        targetLeafIndex = document.querySelectorAll('.book').length - 2;
    }

    lucide.createIcons();

    const flipToEditor = () => {
        if (currentFlipped < targetLeafIndex) {
            flipLeaf(currentFlipped);
            setTimeout(flipToEditor, 320);
        } else if (currentFlipped > targetLeafIndex) {
            flipLeaf(currentFlipped - 1);
            setTimeout(flipToEditor, 320);
        } else {
            setTimeout(() => {
                const editor = document.getElementById('liveRichEditor');
                updateLiveOnPageStyle();
                if (editor) {
                    editor.focus();
                    editor.addEventListener('keyup', saveCursorPosition);
                    editor.addEventListener('mouseup', saveCursorPosition);
                    editor.addEventListener('input', saveCursorPosition);
                    editor.addEventListener('input', playPenScribbleSound);
                }
            }, 550);
        }
    };

    flipToEditor();
}

function updateLiveOnPageStyle() {
    const font = document.getElementById('liveFontSelect').value;
    const editor = document.getElementById('liveRichEditor');
    const titleInput = document.getElementById('livePageTitle');

    if (editor) {
        editor.style.fontFamily = font;
        editor.style.fontSize = font.includes('Lora') ? '16px' : '20px';
        editor.style.color = selectedInk;
    }
    if (titleInput) {
        titleInput.style.fontFamily = font;
        titleInput.style.color = selectedInk;
    }
}

function changeLiveInkColor(color) {
    selectedInk = color;
    const wrapper = document.getElementById('inkPickerWrapper');
    if (wrapper) wrapper.style.backgroundColor = color;
    updateLiveOnPageStyle();
}

function applyTextHighlight(color) {
    const editor = document.getElementById('liveRichEditor');
    const wrapper = document.getElementById('highlighterWrapper');
    if (wrapper) wrapper.style.backgroundColor = color;
    if (!editor) return;

    const sel = window.getSelection();

    if (savedEditorRange && !savedEditorRange.collapsed) {
        sel.removeAllRanges();
        sel.addRange(savedEditorRange);
    }

    if (sel.rangeCount > 0 && !sel.isCollapsed && editor.contains(sel.getRangeAt(0).commonAncestorContainer)) {
        const range = sel.getRangeAt(0);

        const styledSpan = document.createElement('span');
        styledSpan.className = 'highlighted-word';
        styledSpan.style.color = color;
        styledSpan.style.fontWeight = '700';

        const extracted = range.extractContents();
        styledSpan.appendChild(extracted);
        range.insertNode(styledSpan);

        const normalSpace = document.createTextNode('\u200B');
        styledSpan.after(normalSpace);

        const newRange = document.createRange();
        newRange.setStartAfter(normalSpace);
        newRange.collapse(true);
        sel.removeAllRanges();
        sel.addRange(newRange);

        savedEditorRange = null;
    }
}

// ============================================================
// VOICE TYPING (NO DUPLICATE + REAL-TIME FAST)
// ============================================================
let speechRecognition = null;
let isVoiceListening = false;
let lastFinalChunk = "";
let lastFinalTime = 0;

function toggleVoiceTyping() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        alert("Aapka browser Voice Typing support nahi karta. Kripya Chrome ya Edge use karein.");
        return;
    }

    if (isVoiceListening) {
        stopVoiceTyping();
        return;
    }

    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    speechRecognition = new SpeechRecognition();
    speechRecognition.lang = 'en-IN';
    speechRecognition.continuous = !isMobile;
    speechRecognition.interimResults = true;

    const btn = document.getElementById('voiceTypeBtn');

    speechRecognition.onstart = () => {
        isVoiceListening = true;
        if (btn) {
            btn.classList.add('listening');
            btn.innerHTML = `<i data-lucide="mic"></i>`;
            lucide.createIcons();
        }
    };

    speechRecognition.onresult = (event) => {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                finalTranscript += transcript;
            } else {
                interimTranscript += transcript;
            }
        }

        const cleanFinal = finalTranscript.trim();
        const now = Date.now();
        if (cleanFinal) {
            if (cleanFinal.toLowerCase() === lastFinalChunk.toLowerCase() && (now - lastFinalTime) < 1500) {
                finalTranscript = '';
            } else {
                lastFinalChunk = cleanFinal;
                lastFinalTime = now;
                finalTranscript = cleanFinal + ' ';
            }
        }

        updateLiveSpokenText(finalTranscript, interimTranscript);
    };

    speechRecognition.onerror = (event) => {
        console.error("Voice Typing Error:", event.error);
        if (event.error === 'not-allowed') {
            alert("Microphone permission denied! Browser settings mein mic allow karein.");
            stopVoiceTyping();
        }
    };

    speechRecognition.onend = () => {
        if (isVoiceListening && isLiveWritingMode) {
            try {
                speechRecognition.start();
            } catch (e) {
                stopVoiceTyping();
            }
        }
    };

    try {
        speechRecognition.start();
    } catch (err) {
        console.error(err);
    }
}

function stopVoiceTyping() {
    isVoiceListening = false;
    lastFinalChunk = "";

    const interimSpan = document.getElementById('voiceInterimSpan');
    if (interimSpan) {
        const text = interimSpan.innerText.trim();
        if (text) {
            interimSpan.replaceWith(document.createTextNode(text + ' '));
        } else {
            interimSpan.remove();
        }
    }

    if (speechRecognition) {
        speechRecognition.onend = null;
        try { speechRecognition.stop(); } catch (e) {}
        speechRecognition = null;
    }

    const btn = document.getElementById('voiceTypeBtn');
    if (btn) {
        btn.classList.remove('listening');
        btn.innerHTML = `<i data-lucide="mic-off"></i>`;
        lucide.createIcons();
    }
}

function updateLiveSpokenText(finalText, interimText) {
    const editor = document.getElementById('liveRichEditor');
    if (!editor) return;

    let interimSpan = document.getElementById('voiceInterimSpan');

    if (finalText) {
        const finalNode = document.createTextNode(finalText);
        if (interimSpan) {
            interimSpan.parentNode.insertBefore(finalNode, interimSpan);
            interimSpan.innerText = '';
        } else {
            insertNodeAtCursor(editor, finalNode);
        }
    }

    if (interimText) {
        if (!interimSpan) {
            interimSpan = document.createElement('span');
            interimSpan.id = 'voiceInterimSpan';
            interimSpan.className = 'voice-interim-text';
            insertNodeAtCursor(editor, interimSpan);
        }
        interimSpan.innerText = interimText;
    } else if (interimSpan) {
        interimSpan.remove();
    }

    editor.scrollTop = editor.scrollHeight;
}

function insertNodeAtCursor(editor, node) {
    editor.focus();
    const sel = window.getSelection();

    if (savedEditorRange && editor.contains(savedEditorRange.commonAncestorContainer)) {
        sel.removeAllRanges();
        sel.addRange(savedEditorRange);
    }

    if (sel.rangeCount > 0 && editor.contains(sel.getRangeAt(0).commonAncestorContainer)) {
        const range = sel.getRangeAt(0);
        range.deleteContents();
        range.insertNode(node);
        range.setStartAfter(node);
        range.collapse(true);
        sel.removeAllRanges();
        sel.addRange(range);
    } else {
        editor.appendChild(node);
    }
    saveCursorPosition();
}

function cancelLiveWriting() {
    stopVoiceTyping();
    closeMoodModal();
    if (!isLiveWritingMode) return;
    isLiveWritingMode = false;
    momentPhotosBase64 = [];

    document.getElementById('liveWriteToolbar').classList.remove('active');
    document.getElementById('workspaceWrapper').classList.remove('writing-active');
    document.getElementById('normalTopBar').classList.remove('hidden-while-writing');
    document.getElementById('arcMenuContainer').classList.remove('hidden-while-writing');

    renderBook();
}

function processMomentImages(event) {
    const files = Array.from(event.target.files);
    if (!files.length) return;

    const editor = document.getElementById('liveRichEditor');
    if (!editor) return;

    const currentImagesCount = editor.querySelectorAll('.inline-photo-box').length;
    const remainingSlots = 4 - currentImagesCount;

    if (remainingSlots <= 0) {
        alert("Ek page par maximum 4 photos hi add kar sakte hain!");
        event.target.value = '';
        return;
    }

    const selectedFiles = files.slice(0, remainingSlots);
    selectedFiles.forEach((file) => {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = new Image();
            img.onload = function() {
                const canvas = document.createElement('canvas');
                const maxW = 380;
                const scale = Math.min(1, maxW / img.width);
                canvas.width = img.width * scale;
                canvas.height = img.height * scale;
                canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);

                const compressed = canvas.toDataURL('image/jpeg', 0.65);
                insertInlinePhotoAtCursor(compressed);
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });

    event.target.value = '';
}

function insertInlinePhotoAtCursor(base64Src) {
    const editor = document.getElementById('liveRichEditor');
    if (!editor) return;
    editor.focus();

    const photoBox = document.createElement('span');
    photoBox.className = 'inline-photo-box';
    photoBox.contentEditable = 'false';
    photoBox.style.width = '115px';

    const imgEl = document.createElement('img');
    imgEl.src = base64Src;

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'inline-photo-remove';
    removeBtn.innerHTML = '×';
    removeBtn.onclick = (e) => {
        e.stopPropagation();
        photoBox.remove();
    };

    const resizer = document.createElement('span');
    resizer.className = 'inline-photo-resizer';
    resizer.title = 'Drag to resize';
    resizer.innerHTML = '↘';

    const startResize = (clientX) => {
        const startX = clientX;
        const startWidth = photoBox.offsetWidth;
        const maxEditorWidth = editor.clientWidth - 8;

        const onMove = (moveClientX) => {
            const newWidth = Math.min(maxEditorWidth, Math.max(60, startWidth + (moveClientX - startX)));
            photoBox.style.width = `${newWidth}px`;
        };

        const onMouseMove = (e) => onMove(e.clientX);
        const onMouseUp = () => {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);
        };

        const onTouchMove = (e) => {
            if (e.touches.length > 0) {
                e.preventDefault();
                onMove(e.touches[0].clientX);
            }
        };
        const onTouchEnd = () => {
            window.removeEventListener('touchmove', onTouchMove);
            window.removeEventListener('touchend', onTouchEnd);
        };

        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);
        window.addEventListener('touchmove', onTouchMove, { passive: false });
        window.addEventListener('touchend', onTouchEnd);
    };

    resizer.addEventListener('mousedown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        startResize(e.clientX);
    });

    resizer.addEventListener('touchstart', (e) => {
        if (e.touches.length > 0) {
            e.preventDefault();
            e.stopPropagation();
            startResize(e.touches[0].clientX);
        }
    }, { passive: false });

    photoBox.appendChild(imgEl);
    photoBox.appendChild(removeBtn);
    const filterBtn = document.createElement('button');
filterBtn.type = 'button';
filterBtn.className = 'inline-photo-filter-btn';
filterBtn.title = 'Change Filter (Normal / Vintage / Sepia / B&W)';
filterBtn.innerHTML = '✨';
const filters = ['none', 'vintage', 'sepia', 'bw'];
let fIdx = 0;
filterBtn.onclick = (e) => {
    e.stopPropagation();
    fIdx = (fIdx + 1) % filters.length;
    photoBox.setAttribute('data-filter', filters[fIdx]);
};
photoBox.appendChild(filterBtn);
    photoBox.appendChild(resizer);

    const sel = window.getSelection();
    if (savedEditorRange) {
        sel.removeAllRanges();
        sel.addRange(savedEditorRange);
    }

    if (sel.rangeCount > 0 && editor.contains(sel.getRangeAt(0).commonAncestorContainer)) {
        const range = sel.getRangeAt(0);
        range.deleteContents();
        range.insertNode(photoBox);

        const spaceNode = document.createTextNode('\u00A0');
        photoBox.after(spaceNode);
        range.setStartAfter(spaceNode);
        range.collapse(true);
        sel.removeAllRanges();
        sel.addRange(range);
    } else {
        editor.appendChild(photoBox);
        editor.appendChild(document.createTextNode('\u00A0'));
    }

    saveCursorPosition();
}

async function saveLiveMoment() {
    stopVoiceTyping();
    closeMoodModal();
    const titleEl = document.getElementById('livePageTitle');
    const editorEl = document.getElementById('liveRichEditor');
    const title = (titleEl ? titleEl.value.trim() : "") || "Untitled Moment";
    const selectedFont = document.getElementById('liveFontSelect').value;

    if (!editorEl) return;

    const hasText = editorEl.innerText.trim().length > 0;
    const hasImages = editorEl.querySelectorAll('.inline-photo-box').length > 0;

    if (!hasText && !hasImages) {
        alert("Page par kuch likho ya kam se kam ek photo select karo!");
        return;
    }

    const cleanClone = editorEl.cloneNode(true);
  cleanClone.querySelectorAll('.inline-photo-remove, .inline-photo-resizer, .inline-photo-filter-btn').forEach(el => el.remove());
    cleanClone.querySelectorAll('.inline-photo-box').forEach(box => box.removeAttribute('contenteditable'));

    const richHTML = cleanClone.innerHTML;
    const plainText = editorEl.innerText.trim();

    const btn = document.getElementById('liveSaveBtn');
    btn.innerText = "Saving...";
    btn.disabled = true;

    const now = new Date();
    const dateStr = getShortFormattedDate(now);
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    try {
        await db.collection("notebooks").doc(currentUser.email).collection("moments").add({
            date: dateStr,
            time: timeStr,
            title: title,
            mood: selectedMood,
            secretNote: currentSecretNote,
voiceNote: currentVoiceNoteBase64,
            richHTML: richHTML,
            text: plainText,
            fontFamily: selectedFont,
            inkColor: selectedInk,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });

        isLiveWritingMode = false;
        momentPhotosBase64 = [];
        document.getElementById('liveWriteToolbar').classList.remove('active');
        document.getElementById('workspaceWrapper').classList.remove('writing-active');
        document.getElementById('normalTopBar').classList.remove('hidden-while-writing');
        document.getElementById('arcMenuContainer').classList.remove('hidden-while-writing');

        setTimeout(() => {
            renderBook();
            if (diaryEntries.length > 0) {
                goToPage(diaryEntries.length);
            }
        }, 250);
    } catch (err) {
        alert("Save Error: " + err.message);
    } finally {
        btn.innerHTML = `<i data-lucide="check"></i>`;
        lucide.createIcons();
        btn.disabled = false;
    }
}

// --- CHANGE COVER LATER ---
function openCoverModal() {
    document.getElementById('editCoverTitle').value = currentUser.title;
    editFrontImg = currentUser.frontCover || "";
    editBackImg = currentUser.backCover || "";
    if (editFrontImg) showMiniPreview('previewEditFront', editFrontImg);
    if (editBackImg) showMiniPreview('previewEditBack', editBackImg);
    document.getElementById('coverModal').classList.add('active');
}

function closeCoverModal() {
    document.getElementById('coverModal').classList.remove('active');
}

async function updateDiaryCover() {
    const newTitle = document.getElementById('editCoverTitle').value.trim() || currentUser.title;
    const btn = document.getElementById('saveCoverBtn');
    btn.innerText = "Updating...";
    btn.disabled = true;

    try {
        await db.collection("notebooks").doc(currentUser.email).update({
            title: newTitle,
            frontCover: editFrontImg,
            backCover: editBackImg
        });
        currentUser.title = newTitle;
        currentUser.frontCover = editFrontImg;
        currentUser.backCover = editBackImg;
        closeCoverModal();
        renderBook();
    } catch (err) {
        alert("Cover Update Error: " + err.message);
    } finally {
        btn.innerText = "Update Cover";
        btn.disabled = false;
    }
}

document.getElementById('pageInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') goToPage();
});

// ============================================================
// 8. PAGE-FLIP SOUND & SEAMLESS CROSSFADE AMBIENT SOUNDS
// ============================================================
const flipAudio = new Audio('./sound/page.mp3');
flipAudio.preload = 'auto';
flipAudio.volume = 0.65;

const ambientSoundsMap = {
    off:    { label: 'Off',    icon: 'music',      src: null },
    rain:   { label: 'Rain',   icon: 'cloud-rain', src: './sound/rain.mp3' },
    nature: { label: 'Nature', icon: 'trees',      src: './sound/nature.mp3' },
    fire:   { label: 'Fire',   icon: 'flame',      src: './sound/Fire.mp3' },
    ocean:  { label: 'Ocean',  icon: 'waves',      src: './sound/Ocean.mp3' },
    piano:  { label: 'Piano',  icon: 'music-2',    src: './sound/piano.mp3' },
    chimes: { label: 'Chimes', icon: 'wind',       src: './sound/Chimes.mp3' }
};

const preloadedAudioCache = {};
let soundsPreloaded = false;

function preloadAllDiarySounds() {
    if (soundsPreloaded) return;
    soundsPreloaded = true;
    flipAudio.load();
    Object.keys(ambientSoundsMap).forEach((key) => {
        const src = ambientSoundsMap[key].src;
        if (src) {
            const audio = new Audio();
            audio.preload = 'auto';
            audio.src = src;
            audio.load();
            preloadedAudioCache[key] = audio;
        }
    });
}

const TARGET_AMBIENT_VOLUME = 0.4;
let currentAmbientKey = 'off';
let ambientPlayerA = new Audio();
let ambientPlayerB = new Audio();
ambientPlayerA.preload = 'auto';
ambientPlayerB.preload = 'auto';
let activePlayer = ambientPlayerA;
let nextPlayer = ambientPlayerB;
let isCrossfading = false;
let crossfadeTimer = null;

function playPageFlipSound() {
    if (!isFlipSoundEnabled) return;
    try {
        flipAudio.currentTime = 0;
        flipAudio.play().catch(() => {});
    } catch (e) {}
}

function toggleFlipSound() {
    isFlipSoundEnabled = !isFlipSoundEnabled;
    const btn = document.getElementById('flipSoundBtn');
    if (btn) {
        btn.classList.toggle('muted', !isFlipSoundEnabled);
        btn.innerHTML = isFlipSoundEnabled
            ? `<i data-lucide="volume-2"></i>`
            : `<i data-lucide="volume-x"></i>`;
        btn.title = isFlipSoundEnabled ? "Page Flip Sound: ON" : "Page Flip Sound: OFF";
        lucide.createIcons();
    }
}

function toggleAmbientMenu(e) {
    if (e) e.stopPropagation();
    const menu = document.getElementById('ambientMenu');
    if (menu) menu.classList.toggle('open');
}

function closeAmbientMenu() {
    const menu = document.getElementById('ambientMenu');
    if (menu) menu.classList.remove('open');
}

document.addEventListener('click', (e) => {
    const wrap = document.getElementById('ambientDropdownWrap');
    if (wrap && !wrap.contains(e.target)) {
        closeAmbientMenu();
    }
});

function selectAmbientSound(key) {
    closeAmbientMenu();
    if (key === currentAmbientKey) {
        if (key !== 'off') stopAllAmbientAudio();
        return;
    }

    stopAllAmbientAudio();

    if (key === 'off' || !ambientSoundsMap[key] || !ambientSoundsMap[key].src) {
        return;
    }

    currentAmbientKey = key;
    const src = ambientSoundsMap[key].src;

    // Pehle UI aur visual effect turant chalu karein
    updateAmbientUI();
    syncAtmosphereWithSound(key);

    activePlayer = ambientPlayerA;
    nextPlayer = ambientPlayerB;

    activePlayer.src = src;
    nextPlayer.src = src;
    activePlayer.currentTime = 0;
    activePlayer.volume = TARGET_AMBIENT_VOLUME;

    attachCrossfadeListener(activePlayer);
    activePlayer.play().catch(() => {});
}


function attachCrossfadeListener(player) {
    player.ontimeupdate = () => {
        if (currentAmbientKey === 'off' || isCrossfading) return;
        if (!player.duration || isNaN(player.duration)) return;

        const fadeSecs = Math.min(2.0, player.duration * 0.25);
        const remaining = player.duration - player.currentTime;

        if (remaining <= fadeSecs && remaining > 0) {
            triggerSeamlessCrossfade(fadeSecs);
        }
    };
}

function triggerSeamlessCrossfade(fadeSecs) {
    isCrossfading = true;
    const outgoing = activePlayer;
    const incoming = nextPlayer;

    incoming.currentTime = 0;
    incoming.volume = 0;
    incoming.play().catch(() => {});

    const steps = 25;
    const stepTime = (fadeSecs * 1000) / steps;
    let currentStep = 0;

    if (crossfadeTimer) clearInterval(crossfadeTimer);
    crossfadeTimer = setInterval(() => {
        currentStep++;
        const progress = Math.min(1, currentStep / steps);

        outgoing.volume = Math.max(0, TARGET_AMBIENT_VOLUME * (1 - progress));
        incoming.volume = Math.min(TARGET_AMBIENT_VOLUME, TARGET_AMBIENT_VOLUME * progress);

        if (progress >= 1) {
            clearInterval(crossfadeTimer);
            crossfadeTimer = null;
            outgoing.pause();
            outgoing.currentTime = 0;
            outgoing.ontimeupdate = null;

            activePlayer = incoming;
            nextPlayer = outgoing;
            isCrossfading = false;
            attachCrossfadeListener(activePlayer);
        }
    }, stepTime);
}

function stopAllAmbientAudio() {
    if (crossfadeTimer) {
        clearInterval(crossfadeTimer);
        crossfadeTimer = null;
    }
    isCrossfading = false;

    [ambientPlayerA, ambientPlayerB].forEach((p) => {
        p.ontimeupdate = null;
        p.pause();
        p.currentTime = 0;
    });

    currentAmbientKey = 'off';
    updateAmbientUI();
    syncAtmosphereWithSound('off');
}

function updateAmbientUI() {
    const btn = document.getElementById('ambientMusicBtn');
    const info = ambientSoundsMap[currentAmbientKey] || ambientSoundsMap.off;

    if (btn) {
        btn.classList.toggle('active-sound', currentAmbientKey !== 'off');
        btn.innerHTML = `<i data-lucide="${info.icon}"></i><span id="ambientLabel" class="ambient-label">${info.label}</span>`;
    }

    document.querySelectorAll('.ambient-option').forEach((opt) => {
        opt.classList.toggle('active', opt.dataset.sound === currentAmbientKey);
    });

    lucide.createIcons();
}
// ============================================================
// 9. MOOD POPUP PICKER HELPERS
// ============================================================
function openMoodModal(e) {
    if (e) e.stopPropagation();
    const modal = document.getElementById('moodPickerModal');
    if (modal) {
        modal.classList.add('active');
        lucide.createIcons();
    }
}

function closeMoodModal() {
    const modal = document.getElementById('moodPickerModal');
    if (modal) modal.classList.remove('active');
}

function chooseMood(emoji, label) {
    selectedMood = `${emoji} ${label}`;
    const btn = document.getElementById('liveMoodBtn');
    if (btn) {
        btn.innerText = emoji;
        btn.title = `Mood: ${label}`;
    }
    closeMoodModal();
}

// ============================================================
// 10. PIN CHANGE & AUTO-LOCK SETTINGS
// ============================================================
function openSettingsModal() {
    document.getElementById('currentPinInput').value = '';
    document.getElementById('newPinInput').value = '';
    document.getElementById('autoLockSelect').value = String(autoLockMinutes);
    document.getElementById('settingsModal').classList.add('active');
    lucide.createIcons();
}

function closeSettingsModal() {
    document.getElementById('settingsModal').classList.remove('active');
}

async function saveDiarySettings() {
    const currentPin = document.getElementById('currentPinInput').value.trim();
    const newPin = document.getElementById('newPinInput').value.trim();
    const newLockMins = parseInt(document.getElementById('autoLockSelect').value, 10);

    if (newPin) {
        if (currentPin !== currentUser.pin) {
            alert("Current PIN galat hai! PIN change karne ke liye sahi purana PIN daalein.");
            return;
        }
        if (newPin.length < 4) {
            alert("Naya PIN kam se kam 4 digits ka hona chahiye.");
            return;
        }
    }

    const btn = document.getElementById('saveSettingsBtn');
    btn.innerText = "Saving...";
    btn.disabled = true;

    try {
        const updateData = { autoLockMinutes: newLockMins };
        if (newPin) updateData.pin = newPin;

        await db.collection("notebooks").doc(currentUser.email).update(updateData);

        if (newPin) currentUser.pin = newPin;
        currentUser.autoLockMinutes = newLockMins;
        autoLockMinutes = newLockMins;

        startAutoLockWatcher();
        closeSettingsModal();
        alert("Settings successfully save ho gayi!");
    } catch (err) {
        alert("Settings update error: " + err.message);
    } finally {
        btn.innerText = "Save Settings";
        btn.disabled = false;
    }
}

function resetIdleTimer() {
    if (idleTimeoutId) clearTimeout(idleTimeoutId);
    if (!currentUser || isReadOnlyViewer || autoLockMinutes <= 0) return;

    idleTimeoutId = setTimeout(() => {
        const lockedBook = currentUser;
        backToLibrary();
        if (lockedBook) {
            promptBookPin(lockedBook);
        }
    }, autoLockMinutes * 60 * 1000);
}

const idleEvents = ['mousemove', 'mousedown', 'keypress', 'touchstart', 'scroll'];

function startAutoLockWatcher() {
    stopAutoLockWatcher();
    if (autoLockMinutes <= 0) return;
    idleEvents.forEach(evt => window.addEventListener(evt, resetIdleTimer, { passive: true }));
    resetIdleTimer();
}

function stopAutoLockWatcher() {
    if (idleTimeoutId) clearTimeout(idleTimeoutId);
    idleEvents.forEach(evt => window.removeEventListener(evt, resetIdleTimer));
}


// ============================================================
// 11. COZY NIGHT LAMP MODE
// ============================================================
function toggleNightLamp() {
    isNightLampOn = !isNightLampOn;
    document.getElementById('workspaceWrapper').classList.toggle('night-lamp-mode', isNightLampOn);
    const btn = document.getElementById('nightLampBtn');
    if (btn) btn.classList.toggle('active-sound', isNightLampOn);
}
// ============================================================
// 12. SOUND-SYNCED BACKGROUND ATMOSPHERE
// ============================================================
let atmosAnimId = null;
let atmosParticles = [];

function syncAtmosphereWithSound(soundKey) {
    const map = {
        off:    'off',
        rain:   'rain',
        nature: 'fireflies',
        fire:   'snow',
        ocean:  'off',
        piano:  'flowers',
        chimes: 'stars'
    };
    atmosphereMode = map[soundKey] || 'off';
    initAtmosphereCanvas();
}

function initAtmosphereCanvas() {
    const canvas = document.getElementById('atmosphereCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (atmosAnimId) cancelAnimationFrame(atmosAnimId);

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (atmosphereMode === 'off') return;

    const flowerColors = ['#ffb3c6', '#ffd166', '#ff8fab', '#cdb4db', '#bde0fe', '#fff1d0'];
    const count = atmosphereMode === 'rain' ? 65 : (atmosphereMode === 'snow' ? 50 : (atmosphereMode === 'flowers' ? 30 : 40));

    atmosParticles = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 2.5 + 1.2,
        vx: (Math.random() - 0.5) * 0.7,
        vy: atmosphereMode === 'rain' ? (Math.random() * 4 + 5) : (atmosphereMode === 'snow' || atmosphereMode === 'flowers' ? (Math.random() * 1.1 + 0.5) : (Math.random() - 0.5) * 0.5),
        alpha: Math.random() * 0.8 + 0.2,
        dAlpha: (Math.random() * 0.02) + 0.005,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.04,
        color: flowerColors[Math.floor(Math.random() * flowerColors.length)]
    }));

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < atmosParticles.length; i++) {
            const p = atmosParticles[i];
            if (atmosphereMode === 'rain') {
                p.y += p.vy;
                p.x -= 0.8;
                if (p.y > canvas.height) { p.y = -12; p.x = Math.random() * canvas.width; }
                ctx.strokeStyle = 'rgba(215, 230, 250, 0.28)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p.x - 2, p.y + 13);
                ctx.stroke();
            } else if (atmosphereMode === 'fireflies') {
                p.x += p.vx;
                p.y += p.vy;
                p.alpha += p.dAlpha;
                if (p.alpha > 0.95 || p.alpha < 0.1) p.dAlpha *= -1;
                if (p.x < 0) p.x = canvas.width;
                if (p.x > canvas.width) p.x = 0;
                if (p.y < 0) p.y = canvas.height;
                if (p.y > canvas.height) p.y = 0;

                // Fast soft outer halo (bina slow shadowBlur ke)
                ctx.fillStyle = `rgba(255, 209, 102, ${p.alpha * 0.25})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = `rgba(255, 225, 120, ${p.alpha})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fill();
            } else if (atmosphereMode === 'snow') {
                p.y += p.vy;
                p.x += Math.sin(p.angle) * 0.5;
                p.angle += 0.015;
                if (p.y > canvas.height) { p.y = -8; p.x = Math.random() * canvas.width; }
                ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * 0.75})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fill();
            } else if (atmosphereMode === 'flowers') {
                p.y += p.vy;
                p.x += Math.sin(p.angle) * 0.7;
                p.angle += p.spin;
                if (p.y > canvas.height + 10) { p.y = -10; p.x = Math.random() * canvas.width; }
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.angle);
                ctx.fillStyle = p.color;
                ctx.globalAlpha = 0.8;
                ctx.beginPath();
                ctx.ellipse(0, 0, p.r * 2.1, p.r * 1.1, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            } else if (atmosphereMode === 'stars') {
                p.alpha += p.dAlpha;
                if (p.alpha > 1 || p.alpha < 0.15) p.dAlpha *= -1;
                ctx.fillStyle = `rgba(255, 244, 214, ${p.alpha})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r * 0.85, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        atmosAnimId = requestAnimationFrame(draw);
    }
    draw();
}

// ============================================================
// 13. ZERO-LATENCY FOUNTAIN PEN SOUND
// ============================================================
let penAudioCtx = null;
let lastPenSoundTime = 0;

function warmUpPenAudio() {
    try {
        if (!penAudioCtx) penAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (penAudioCtx.state === 'suspended') penAudioCtx.resume();
    } catch (e) {}
}

function togglePenSound() {
    isPenSoundEnabled = !isPenSoundEnabled;
    if (isPenSoundEnabled) warmUpPenAudio();
    const btn = document.getElementById('penSoundBtn');
    if (btn) {
        btn.classList.toggle('active-tool', isPenSoundEnabled);
        btn.title = isPenSoundEnabled ? "Pen Sound: ON" : "Pen Sound: OFF";
    }
}

function playPenScribbleSound() {
    if (!isPenSoundEnabled) return;
    const now = performance.now();
    if (now - lastPenSoundTime < 35) return;
    lastPenSoundTime = now;

    try {
        if (!penAudioCtx) penAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (penAudioCtx.state === 'suspended') penAudioCtx.resume();
        const t = penAudioCtx.currentTime;

        const osc = penAudioCtx.createOscillator();
        const gain = penAudioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(260 + Math.random() * 65, t);
        osc.frequency.exponentialRampToValueAtTime(95, t + 0.025);

        gain.gain.setValueAtTime(0.05, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.028);

        osc.connect(gain);
        gain.connect(penAudioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.03);
    } catch (e) {}
}
// ============================================================
// 14. ANIMATED VINTAGE ENVELOPE (SMOOTH OPEN & FOLD CLOSE)
// ============================================================
function openSecretNoteEditor() {
    document.getElementById('secretModalHeading').innerHTML = `<i data-lucide="feather"></i> Secret Letter`;
    document.getElementById('secretModalSub').innerText = "Draft";
    document.getElementById('secretNoteEditArea').style.display = 'flex';
    document.getElementById('secretNoteReadArea').style.display = 'none';
    document.getElementById('secretNoteInput').value = currentSecretNote;
    showEnvelopeAnimated();
}

function openSavedSecretNote(e, entryIndex) {
    e.stopPropagation();
    const entry = diaryEntries[entryIndex];
    if (!entry || !entry.secretNote) return;

    document.getElementById('secretModalHeading').innerHTML = `<i data-lucide="feather"></i> Secret Letter`;
    document.getElementById('secretModalSub').innerText = entry.date || "";
    document.getElementById('secretNoteEditArea').style.display = 'none';
    document.getElementById('secretNoteReadArea').style.display = 'flex';
    document.getElementById('secretNoteDisplay').innerText = entry.secretNote;
    showEnvelopeAnimated();
}

function showEnvelopeAnimated() {
    const modal = document.getElementById('secretNoteModal');
    const wrapper = document.getElementById('envWrapper');
    wrapper.classList.remove('is-open');
    modal.classList.add('active');
    lucide.createIcons();

    // Pehle envelope dikhega, phir 140ms baad flap khul kar paper smoothly upar niklega
    setTimeout(() => {
        wrapper.classList.add('is-open');
    }, 140);
}

function closeSecretNoteModal() {
    const modal = document.getElementById('secretNoteModal');
    const wrapper = document.getElementById('envWrapper');
    // Pehle paper smoothly andar jayega aur flap band hoga
    wrapper.classList.remove('is-open');
    setTimeout(() => {
        modal.classList.remove('active');
    }, 620);
}

function saveSecretNoteDraft() {
    currentSecretNote = document.getElementById('secretNoteInput').value.trim();
    const btn = document.getElementById('secretEnvBtn');
    if (btn) btn.classList.toggle('active-tool', currentSecretNote.length > 0);
    closeSecretNoteModal();
}

function clearSecretNote() {
    currentSecretNote = "";
    document.getElementById('secretNoteInput').value = "";
    document.getElementById('secretEnvBtn')?.classList.remove('active-tool');
    closeSecretNoteModal();
}

// ============================================================
// 15. VOICE NOTE RECORDER STICKER (RECORD & PLAY)
// ============================================================
async function toggleVoiceNoteRecord() {
    const btn = document.getElementById('voiceNoteBtn');

    if (isRecordingVoiceNote && mediaRecorder) {
        mediaRecorder.stop();
        return;
    }

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioChunks = [];
        mediaRecorder = new MediaRecorder(stream, { audioBitsPerSecond: 16000 });

        mediaRecorder.ondataavailable = (e) => {
            if (e.data.size > 0) audioChunks.push(e.data);
        };

        mediaRecorder.onstop = () => {
            clearTimeout(voiceRecordTimer);
            isRecordingVoiceNote = false;
            stream.getTracks().forEach(t => t.stop());

            const blob = new Blob(audioChunks, { type: 'audio/webm' });
            const reader = new FileReader();
            reader.onloadend = () => {
                currentVoiceNoteBase64 = reader.result;
                if (btn) {
                    btn.classList.remove('listening');
                    btn.classList.add('active-tool');
                    btn.title = "Voice Note Attached! Tap again to re-record";
                }
            };
            reader.readAsDataURL(blob);
        };

        mediaRecorder.start();
        isRecordingVoiceNote = true;
        if (btn) {
            btn.classList.add('listening');
            btn.title = "Recording... Tap to stop (Max 20s)";
        }

        voiceRecordTimer = setTimeout(() => {
            if (isRecordingVoiceNote && mediaRecorder) mediaRecorder.stop();
        }, 20000);
    } catch (err) {
        alert("Mic access allow karein voice note record karne ke liye.");
    }
}

function toggleVoiceStickerPlay(e, btnEl) {
    e.stopPropagation();
    const audioSrc = btnEl.getAttribute('data-audio');
    if (!audioSrc) return;

    const resetAllStickers = () => {
        document.querySelectorAll('.voice-recorder-sticker.playing').forEach(b => {
            b.classList.remove('playing');
            const lbl = b.querySelector('.rec-label');
            if (lbl) lbl.innerText = 'Voice Note';
            const iconBox = b.querySelector('.rec-play-circle');
            if (iconBox) iconBox.innerHTML = `<i data-lucide="play"></i>`;
        });
        lucide.createIcons();
    };

    if (activeStickerAudio && !activeStickerAudio.paused) {
        const wasSame = (activeStickerAudio.src === audioSrc);
        activeStickerAudio.pause();
        resetAllStickers();
        if (wasSame) return;
    }

    activeStickerAudio = new Audio(audioSrc);
    btnEl.classList.add('playing');
    const lbl = btnEl.querySelector('.rec-label');
    if (lbl) lbl.innerText = 'Playing...';
    const iconBox = btnEl.querySelector('.rec-play-circle');
    if (iconBox) iconBox.innerHTML = `<i data-lucide="pause"></i>`;
    lucide.createIcons();

    activeStickerAudio.onended = () => {
        resetAllStickers();
    };
    activeStickerAudio.play().catch(() => {});
}
