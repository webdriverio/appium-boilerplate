import WebView from '../helpers/WebView.js';

class WebViewScreen extends WebView {
    /**
     * Wait for the screen to be displayed based on Xpath
     */
    async waitForWebViewIsDisplayedByXpath (isShown = true): Promise<boolean|void> {
        // iOS nests multiple `XCUIElementTypeWebView` elements, so we take the first one to get a unique match
        const selector =  browser.isAndroid ? '*//android.webkit.WebView' : '(//XCUIElementTypeWebView)[1]';

        return $(selector).waitForDisplayed({
            timeout: 45000,
            reverse: !isShown,
        });
    }
}

export default new WebViewScreen();
