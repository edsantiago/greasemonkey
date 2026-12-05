// ==UserScript==
// @name         Kobo-Link-to-Book-Sites
// @namespace    https://github.com/edsantiago/greasemonkey
// @downloadURL  https://raw.githubusercontent.com/edsantiago/greasemonkey/master/kobo-booksites/kobo-booksites.user.js
// @version      0.4
// @description  Adds buttons on kobo.com book pages linking to GR/Hardcover
// @match        https://*.kobo.com/*
// @grant        none
// @license      MIT
// ==/UserScript==

/*
** Changelog:
**
** 2026-12-05  0.4  0.3 didn't work. Try waiting for Save-Preview button
**
** 2026-12-04  0.3  kobo has changed their layout
**
** 2024-12-08  0.2  roughly working implementation
**
** 2024-12-08  0.1  stolen shamelessly from SirGryphin's Open in Goodreads
**                  https://greasyfork.org/en/scripts/470655-open-in-goodreads
*/

(function () {
    'use strict';

    function findisbn() {
        var lis = document.getElementsByTagName('li');
        if (lis) {
            for (var i=0; i < lis.length; i++) {
                var match = lis[i].innerText.match(/ISBN:\s+(\d+)/);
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

    function addButtons(mainimage) {
        // Make sure page is for a book and includes ISBN
        var isbn = findisbn();
        if (! isbn) {
            return;
        }

        const centerDiv = document.createElement('div');
        centerDiv.style.textAlign = 'center';
        centerDiv.appendChild(makeButton('Goodreads', '#377458', `https://www.goodreads.com/book/isbn?isbn=${isbn}`));

        centerDiv.appendChild(makeButton('Hardcover', '#4338ca', `https://hardcover.app/edition/isbn/${isbn}`));

        mainimage.parentNode.insertBefore(centerDiv, mainimage.nextSibling);
    }

    // Observer to detect when the target elements are available
    const observer = new MutationObserver(() => {
        var mainimage = document.querySelectorAll('[data-testid="cover"]');
        var saveprvw  = document.querySelectorAll('[data-testid="save-preview"]');

        if (mainimage && mainimage[0].complete && mainimage[0].naturalWidth > 0) {
            if (saveprvw && saveprvw[0].textContent) {
                addButtons(mainimage[0]);
                observer.disconnect(); // Stop observing once the button is added
            }
        }
    });

    // Start observing for changes in the DOM
    observer.observe(document.body, { childList: true, subtree: true });
})();
