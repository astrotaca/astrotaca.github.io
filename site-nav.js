// Site header: the mobile menu, the Products dropdown, the current-page highlight and the
// light/dark toggle.
// The saved theme is applied before first paint by the inline theme-init script in <head>,
// so the page never depends on this file to look right.

function initMenu() {
    const header = document.getElementById("site-header")
    const nav = document.getElementById("site-nav")
    const toggle = document.getElementById("menu-toggle")
    if (!header || !nav || !toggle) return

    const label = toggle.querySelector(".menu-toggle-label")
    const main = document.querySelector("main")
    // Matches the breakpoint in styles.css where the links fit in the header.
    const wide = window.matchMedia("(min-width: 1100px)")

    function setOpen(open, { restoreFocus = false } = {}) {
        open = open && !wide.matches
        header.classList.toggle("menu-open", open)
        document.documentElement.classList.toggle("menu-open", open)
        toggle.setAttribute("aria-expanded", String(open))
        if (label) label.textContent = open ? "Close" : "Menu"
        if (main) main.inert = open

        if (open) {
            nav.querySelector("a")?.focus({ preventScroll: true })
        } else if (restoreFocus) {
            toggle.focus({ preventScroll: true })
        }
    }

    toggle.addEventListener("click", () => setOpen(!header.classList.contains("menu-open"), { restoreFocus: true }))

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && header.classList.contains("menu-open")) {
            setOpen(false, { restoreFocus: true })
        }
    })

    // A link to a section on the same page (like /software#download) doesn't reload the page,
    // so close the menu by hand.
    nav.addEventListener("click", event => {
        if (event.target.closest("a")) setOpen(false)
    })

    wide.addEventListener("change", () => setOpen(false))
}

// Products opens a small menu. On a computer it opens when the mouse moves over it, and a
// click, Enter or Space opens it too, so it works with a keyboard and on touch screens.
// In the phone menu it opens and closes in place.
function initDropdowns() {
    const wide = window.matchMedia("(min-width: 1100px)")

    document.querySelectorAll(".nav-dropdown").forEach(dropdown => {
        const toggle = dropdown.querySelector(".nav-dropdown-toggle")
        if (!toggle) return
        let openedByHover = false
        let closeTimer

        const setOpen = open => {
            clearTimeout(closeTimer)
            dropdown.classList.toggle("open", open)
            toggle.setAttribute("aria-expanded", String(open))
            if (!open) openedByHover = false
        }

        toggle.addEventListener("click", () => {
            // A click right after the mouse opened it keeps it open instead of closing it again.
            if (openedByHover) {
                openedByHover = false
                return
            }
            setOpen(!dropdown.classList.contains("open"))
        })

        dropdown.addEventListener("pointerenter", event => {
            if (event.pointerType !== "mouse" || !wide.matches || dropdown.classList.contains("open")) return
            setOpen(true)
            openedByHover = true
        })

        dropdown.addEventListener("pointerleave", event => {
            if (event.pointerType !== "mouse" || !wide.matches) return
            closeTimer = setTimeout(() => setOpen(false), 150)
        })

        dropdown.addEventListener("keydown", event => {
            if (event.key === "Escape" && dropdown.classList.contains("open")) {
                event.stopPropagation()
                setOpen(false)
                toggle.focus()
            }
        })

        // Tabbing out of it, or clicking anywhere else, closes it on a computer.
        dropdown.addEventListener("focusout", event => {
            if (wide.matches && !dropdown.contains(event.relatedTarget)) setOpen(false)
        })

        document.addEventListener("click", event => {
            if (wide.matches && !dropdown.contains(event.target)) setOpen(false)
        })

        wide.addEventListener("change", () => setOpen(false))
    })
}

function markCurrentPage() {
    const normalizePath = p => p.replace(/\.html$/, "").replace(/\/+$/, "") || "/"
    const path = normalizePath(window.location.pathname)

    document.querySelectorAll(".site-nav .nav-link").forEach(link => {
        const href = link.hasAttribute("href") ? normalizePath(link.getAttribute("href")) : null
        // data-match lists the sections a link or the Products button stands for.
        const sections = [href, ...(link.dataset.match || "").split(" ")].filter(Boolean)
        const isActive = sections.some(section => path === section || (section !== "/" && path.startsWith(section + "/")))
        link.classList.toggle("active", isActive)
        if (isActive && href) link.setAttribute("aria-current", path === href ? "page" : "location")
        else link.removeAttribute("aria-current")
    })

    document.querySelectorAll(".nav-dropdown-menu a").forEach(link => {
        if (normalizePath(link.getAttribute("href")) === path) link.setAttribute("aria-current", "page")
        else link.removeAttribute("aria-current")
    })
}

function initThemeToggle() {
    const toggle = document.getElementById("theme-toggle")
    if (!toggle) return

    const root = document.documentElement

    const syncState = () => {
        const isLight = root.classList.contains("light-mode")
        toggle.setAttribute("aria-pressed", isLight ? "true" : "false")
        toggle.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode")
    }

    syncState()

    toggle.addEventListener("click", () => {
        const isLight = root.classList.toggle("light-mode")
        try {
            localStorage.setItem("theme", isLight ? "light" : "dark")
        } catch (e) {}
        syncState()
    })
}

function initSiteNav() {
    initMenu()
    initDropdowns()
    markCurrentPage()
    initThemeToggle()
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSiteNav)
} else {
    initSiteNav()
}
