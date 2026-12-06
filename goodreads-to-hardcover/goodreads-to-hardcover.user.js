// ==UserScript==
// @name         Goodreads-to-Hardcover
// @namespace    https://github.com/edsantiago/greasemonkey
// @downloadURL  https://raw.githubusercontent.com/edsantiago/greasemonkey/main/goodreads-to-hardcover.user.js
// @version      0.2
// @description  Adds buttons on goodreads.com book pages linking to Hardcover
// @match        https://*.goodreads.com/*
// @grant        none
// @license      MIT
// ==/UserScript==

/*
** Changelog:
**
** 2026-12-05  0.2  look for ISBN in header application/ld+json script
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
        console.log("no isbn found in ld+json, trying DescListItem");

        var lis = document.getElementsByClassName('DescListItem');
        if (lis) {
            for (var i=0; i < lis.length; i++) {
                var match = lis[i].textContent.match(/ISBN\s*(\d+)/);
                if (match && match[1]) {
                    return match[1];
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

        var actions = document.getElementsByClassName('BookActions__button');
        if (!actions) {
            return;
        }

        const centerDiv = document.createElement('div');
        centerDiv.style.textAlign = 'center';

        centerDiv.appendChild(makeButton('Hardcover', '#4338ca', `https://hardcover.app/edition/isbn/${isbn}`));


        actions[0].parentNode.insertBefore(centerDiv, actions[0].nextSibling);
    }

    // Observer to detect when the target elements are available
    const observer = new MutationObserver(() => {
        var agtable = document.getElementById("AGtable");

        if (agtable) {
            addButton();
            observer.disconnect(); // Stop observing once the button is added
        }
    });

    // Start observing for changes in the DOM
    observer.observe(document.body, { childList: true, subtree: true });
})();
