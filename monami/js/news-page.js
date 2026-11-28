// 모나미 뉴스: 제품소개 페이지와 같은 탭 및 갤러리 페이지네이션
document.addEventListener("DOMContentLoaded", () => {
    const tabButtons = Array.from(document.querySelectorAll("[data-news-tab]"));
    const tabPanels = Array.from(document.querySelectorAll(".news-list-section[role='tabpanel']"));

    const activateTab = (button, moveFocus = false) => {
        const targetId = button.dataset.newsTab;

        tabButtons.forEach((tab) => {
            const selected = tab === button;
            tab.classList.toggle("is-active", selected);
            tab.setAttribute("aria-selected", String(selected));
            tab.tabIndex = selected ? 0 : -1;
        });

        tabPanels.forEach((panel) => {
            panel.hidden = panel.id !== targetId;
        });

        if (moveFocus) button.focus();
    };

    const activateNewsTabFromHash = () => {
        const targetId = window.location.hash.slice(1);
        const targetButton = tabButtons.find((button) => button.dataset.newsTab === targetId);
        if (targetButton) activateTab(targetButton);
    };

    tabButtons.forEach((button, index) => {
        button.addEventListener("click", () => activateTab(button));
        button.addEventListener("keydown", (event) => {
            if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
            event.preventDefault();

            let nextIndex = index;
            if (event.key === "ArrowRight") nextIndex = (index + 1) % tabButtons.length;
            if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabButtons.length) % tabButtons.length;
            if (event.key === "Home") nextIndex = 0;
            if (event.key === "End") nextIndex = tabButtons.length - 1;

            activateTab(tabButtons[nextIndex], true);
        });
    });

    // 헤더 서브 메뉴의 주소(#video-library 등)에 맞춰 해당 탭을 엽니다.
    activateNewsTabFromHash();
    window.addEventListener("hashchange", activateNewsTabFromHash);

    // 각 탭의 갤러리는 한 페이지에 3개씩 보여줍니다.
    tabPanels.forEach((panel) => {
        const cards = Array.from(panel.querySelectorAll(".news-gallery-card"));
        const pagination = panel.querySelector(".news-pagination");
        if (!cards.length || !pagination) return;

        const itemsPerPage = 3;
        const totalPages = Math.ceil(cards.length / itemsPerPage);
        let currentPage = 1;

        const renderPage = () => {
            cards.forEach((card, index) => {
                const firstIndex = (currentPage - 1) * itemsPerPage;
                card.hidden = index < firstIndex || index >= firstIndex + itemsPerPage;
            });

            pagination.innerHTML = "";

            const previous = document.createElement("button");
            previous.type = "button";
            previous.textContent = "<";
            previous.setAttribute("aria-label", "이전 페이지");
            previous.disabled = currentPage === 1;
            previous.addEventListener("click", () => {
                if (currentPage > 1) {
                    currentPage -= 1;
                    renderPage();
                }
            });

            const numbers = document.createElement("div");
            numbers.className = "news-pagination-pages";

            for (let page = 1; page <= totalPages; page += 1) {
                const button = document.createElement("button");
                button.type = "button";
                button.textContent = String(page);
                button.setAttribute("aria-label", page + "페이지");
                button.setAttribute("aria-current", page === currentPage ? "page" : "false");
                if (page === currentPage) button.classList.add("is-current");
                button.addEventListener("click", () => {
                    currentPage = page;
                    renderPage();
                });
                numbers.appendChild(button);
            }

            const next = document.createElement("button");
            next.type = "button";
            next.textContent = ">";
            next.setAttribute("aria-label", "다음 페이지");
            next.disabled = currentPage === totalPages;
            next.addEventListener("click", () => {
                if (currentPage < totalPages) {
                    currentPage += 1;
                    renderPage();
                }
            });

            pagination.append(previous, numbers, next);
        };

        renderPage();
    });

    // 동영상 썸네일을 누르면 화면 중앙 모달에서 유튜브를 재생합니다.
    const videoModal = document.createElement("div");
    videoModal.className = "news-video-modal";
    videoModal.setAttribute("aria-hidden", "true");
    videoModal.innerHTML = `
        <div class="news-video-modal__backdrop" data-modal-close></div>
        <div class="news-video-modal__dialog" role="dialog" aria-modal="true" aria-label="동영상 플레이어">
            <button class="news-video-modal__close" type="button" aria-label="영상 닫기" data-modal-close>×</button>
            <div class="news-video-modal__player"></div>
        </div>
    `;
    document.body.appendChild(videoModal);

    const modalPlayer = videoModal.querySelector(".news-video-modal__player");
    let lastVideoTrigger = null;

    const closeVideoModal = () => {
        if (!videoModal.classList.contains("is-open")) return;
        videoModal.classList.remove("is-open");
        videoModal.setAttribute("aria-hidden", "true");
        modalPlayer.replaceChildren();
        document.body.classList.remove("video-modal-open");
        if (lastVideoTrigger) lastVideoTrigger.focus();
    };

    document.querySelectorAll(".news-gallery-link[data-youtube-id]").forEach((link) => {
        link.addEventListener("click", (event) => {
            event.preventDefault();

            const videoId = link.dataset.youtubeId;
            if (!videoId) return;

            const title = link.querySelector(".news-gallery-copy h3")?.textContent.trim() || "모나미 동영상";
            const player = document.createElement("iframe");
            player.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(videoId) + "?autoplay=1&rel=0";
            player.title = title;
            player.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
            player.referrerPolicy = "strict-origin-when-cross-origin";
            player.allowFullscreen = true;

            modalPlayer.replaceChildren(player);
            lastVideoTrigger = link;
            videoModal.classList.add("is-open");
            videoModal.setAttribute("aria-hidden", "false");
            document.body.classList.add("video-modal-open");
            videoModal.querySelector(".news-video-modal__close").focus();
        });
    });

    videoModal.querySelectorAll("[data-modal-close]").forEach((control) => {
        control.addEventListener("click", closeVideoModal);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeVideoModal();
    });

    // 상세 페이지가 아직 없는 나머지 준비용 링크는 임시 이동을 막습니다.
    document.querySelectorAll(".news-gallery-link[href='#']:not([data-video-src])").forEach((link) => {
        link.addEventListener("click", (event) => event.preventDefault());
    });
});
