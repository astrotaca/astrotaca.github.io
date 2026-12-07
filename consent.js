// Cookie banner for Google Analytics. The build only adds this script to the pages when
// GA_MEASUREMENT_ID is set in wrangler.jsonc (see README.md), and passes the ID in data-ga-id.
//
// How it follows the rules (ekomloven § 3-15 and Datatilsynet's cookie guidance):
// - Nothing is loaded from Google until the visitor clicks Accept. Google's script isn't in the
//   page at all before that ("basic" consent mode).
// - Accept and Reject are the same kind of button, side by side, with nothing pre-selected.
// - The choice is kept in this browser for six months, then the banner asks again. Raise VERSION
//   to ask everyone again sooner, for example when the banner text or the companies involved change.
// - Cookie settings in the footer reopens the banner at any time. Rejecting after accepting stops
//   Google Analytics on the page and deletes its cookies.
// The privacy page (privacy.html) describes the same cookies and periods; keep the two in step.

(function () {
    const script = document.currentScript
    const gaId = script && script.getAttribute("data-ga-id")
    if (!gaId || !/^G-[A-Z0-9]+$/.test(gaId)) return

    const STORAGE_KEY = "cookie-consent"
    const VERSION = 1
    const DAY = 24 * 60 * 60
    // How long a choice, accept or reject, is kept before the banner asks again.
    const CHOICE_DAYS = 182
    // Google Analytics cookies expire after the same period instead of Google's default of two years.
    const COOKIE_SECONDS = CHOICE_DAYS * DAY

    let analyticsLoaded = false
    let banner = null
    let opener = null

    // The saved choice: true (accepted), false (rejected) or null (not asked yet, or expired).
    function savedChoice() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null")
            if (!saved || saved.v !== VERSION || typeof saved.analytics !== "boolean" || typeof saved.at !== "number") return null
            const age = Date.now() - saved.at
            return age >= 0 && age < CHOICE_DAYS * DAY * 1000 ? saved.analytics : null
        } catch (error) {
            return null
        }
    }

    function saveChoice(analytics) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: VERSION, analytics, at: Date.now() }))
        } catch (error) {
            // Storage blocked: the choice still applies to this page, and the banner asks again on the next one.
        }
    }

    function startAnalytics() {
        window[`ga-disable-${gaId}`] = false
        if (analyticsLoaded) return
        analyticsLoaded = true
        window.dataLayer = window.dataLayer || []
        window.gtag = function () { window.dataLayer.push(arguments) }
        // Analytics only: no advertising use of the data.
        window.gtag("consent", "default", {
            analytics_storage: "granted",
            ad_storage: "denied",
            ad_user_data: "denied",
            ad_personalization: "denied",
        })
        window.gtag("js", new Date())
        window.gtag("config", gaId, {
            allow_google_signals: false,
            allow_ad_personalization_signals: false,
            cookie_expires: COOKIE_SECONDS,
        })
        const tag = document.createElement("script")
        tag.async = true
        tag.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`
        document.head.appendChild(tag)
    }

    function stopAnalytics() {
        // Google's documented switch: gtag.js sends nothing more from this page.
        window[`ga-disable-${gaId}`] = true
        deleteAnalyticsCookies()
    }

    // _ga and _ga_<ID>, set on the site's domain and its parent domains.
    function deleteAnalyticsCookies() {
        const names = document.cookie.split(";")
            .map(cookie => cookie.split("=")[0].trim())
            .filter(name => /^_ga(_|$)/.test(name))
        const parts = window.location.hostname.split(".")
        const domains = [""]
        for (let i = 0; i < parts.length - 1; i++) domains.push(`; domain=.${parts.slice(i).join(".")}`)
        for (const name of names) {
            for (const domain of domains) {
                document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`
            }
        }
    }

    function choose(analytics) {
        saveChoice(analytics)
        if (analytics) startAnalytics()
        else stopAnalytics()
        hideBanner()
    }

    function buildBanner() {
        const section = document.createElement("section")
        section.className = "consent-banner"
        section.setAttribute("aria-labelledby", "consent-title")
        section.innerHTML = `
            <div class="consent-inner">
                <div class="consent-text">
                    <h2 id="consent-title" tabindex="-1">Analytics cookies</h2>
                    <p>With your consent, AstroTaca uses Google Analytics to see which pages are visited. It sets cookies and sends Google details of your visit, such as the pages you open, your browser and your approximate location. <a href="/privacy#analytics">Privacy policy</a></p>
                    <p class="consent-current" hidden></p>
                </div>
                <div class="consent-actions">
                    <button type="button" class="btn-link btn-secondary" data-consent="accept">Accept</button>
                    <button type="button" class="btn-link btn-secondary" data-consent="reject">Reject</button>
                </div>
            </div>`
        section.addEventListener("click", event => {
            const button = event.target.closest("[data-consent]")
            if (button) choose(button.dataset.consent === "accept")
        })
        return section
    }

    // Keeps the bottom of the page readable above the banner.
    const resize = typeof ResizeObserver === "function"
        ? new ResizeObserver(() => {
            if (banner) document.documentElement.style.setProperty("--consent-space", `${banner.offsetHeight}px`)
        })
        : null

    function showBanner(fromSettings) {
        if (!banner) banner = buildBanner()
        const current = banner.querySelector(".consent-current")
        const choice = savedChoice()
        current.hidden = !fromSettings || choice === null
        current.textContent = choice ? "You have accepted analytics cookies." : "You have rejected analytics cookies."
        if (!banner.isConnected) document.body.prepend(banner)
        document.documentElement.classList.add("consent-open")
        document.documentElement.style.setProperty("--consent-space", `${banner.offsetHeight}px`)
        if (resize) resize.observe(banner)
        // Opened from Cookie settings: move focus to the banner. On page load, leave focus alone.
        if (fromSettings) banner.querySelector("#consent-title").focus()
    }

    function hideBanner() {
        if (!banner) return
        if (resize) resize.unobserve(banner)
        banner.remove()
        document.documentElement.classList.remove("consent-open")
        document.documentElement.style.removeProperty("--consent-space")
        if (opener && opener.isConnected) opener.focus()
        opener = null
    }

    document.addEventListener("click", event => {
        const button = event.target.closest("[data-cookie-settings]")
        if (!button) return
        opener = button
        showBanner(true)
    })

    const choice = savedChoice()
    if (choice === true) {
        startAnalytics()
    } else {
        // No valid consent (rejected, expired or never given): no Google Analytics cookies may stay.
        deleteAnalyticsCookies()
        if (choice === null) showBanner(false)
    }
})()
