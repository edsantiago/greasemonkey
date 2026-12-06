// ==UserScript==
// @name         Hardcover-to-Goodreads
// @namespace    https://github.com/edsantiago/greasemonkey
// @downloadURL  https://raw.githubusercontent.com/edsantiago/greasemonkey/main/hardcover-to-goodreads.user.js
// @version      0.1
// @description  Adds buttons on hardcover.app book pages linking to goodreads
// @match        https://*.hardcover.app/*
// @grant        none
// @license      MIT
// ==/UserScript==

/*
** Changelog:
**
** 2026-12-05  0.1  initial version
*/

(function () {
    function findisbn() {
        // Page includes a block with ISBN, title, other stuff
        var ldj = document.querySelectorAll('script[type="application/ld+json"]');
        if (ldj) {
            for (var i=0; i < ldj.length; i++) {
                var jldj = JSON.parse(ldj[i].innerText);
                if (jldj.isbn) {
                    return jldj.isbn;
                }
            }
        }

        console.log("findisbn(): no joy");
        return;
    }

    function makeButton(siteName, bgColor, Url) {
        const button = document.createElement('a');
        button.innerText = `Open in ${siteName}`;
        button.style.cssText = `
                        margin: 10px auto;
                        display: block;
                        color: #ffffff;
                        background-color: ${bgColor};
                        border: none;
                        border-radius: 4px;
                        padding: 8px 12px;
                        font-family: Arial, sans-serif;
                        font-size: 14px;
                        font-weight: bold;
                        cursor: pointer;
                    `;
        button.href = Url;
        button.target = '_blank';

        return button;
    }

    function addButton() {
        // Make sure page is for a book and includes ISBN
        var isbn = findisbn();
        if (! isbn) {
            return;
        }

        var title = document.querySelectorAll('h1[class*="text-2xl"]');
        if (!title) {
            console.log("no title");
            return;
        }
        console.log(title);

        const centerDiv = document.createElement('span');
        centerDiv.style.textAlign = 'center';

        centerDiv.appendChild(makeButton('Goodreads', '#377458', `https://www.goodreads.com/book/isbn?isbn=${isbn}`));

        // title[0].parentNode.insertBefore(centerDiv, title[0].nextSibling);
        title[0].innerHTML = title[0].innerHTML + centerDiv.innerHTML;
    }

    // Observer to detect when the target elements are available
    const observer = new MutationObserver(() => {
        var btnChange = document.querySelectorAll('button[aria-label="Change status"]');

        if (btnChange) {
            for (var i=0; i < btnChange.length; i++) {
                if (btnChange[i].textContent.includes("Loading..")) {
                    return;
                }
            }

            addButton();
            observer.disconnect(); // Stop observing once the button is added
        }
    });

    // Start observing for changes in the DOM
    // FIXME: 2026-12-05: hardcover clicks don't seem to reload pages!
    observer.observe(document.body, { childList: true, subtree: true });

    const observeUrlChange = () => {
        let oldHref = document.location.href;
        const body = document.querySelector('body');
        const observer2 = new MutationObserver(mutations => {
            if (oldHref !== document.location.href) {
                oldHref = document.location.href;
                /* Changed ! your code here */
                observer.observe(document.body, { childList: true, subtree: true });
            }
        });
        observer2.observe(body, { childList: true, subtree: true });
    };

    window.onload = observeUrlChange;
})();
