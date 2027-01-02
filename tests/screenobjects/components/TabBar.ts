export default class TabBar {
    /**
     * Get a tab based on its name.
     * On iOS the accessibility id of a tab can also be used by other elements on the screen, for example the `Login` text
     * on the Login screen, so for iOS we narrow the selector down to the button in the tab bar
     */
    private static tab (name: string) {
        return driver.isIOS
            ? $(`-ios predicate string:type == "XCUIElementTypeButton" AND name == "${name}"`)
            : $(`~${name}`);
    }

    static async openHome () {
        await this.tab('Home').click();
    }

    static async openWebView () {
        await this.tab('Webview').click();
    }

    static async openLogin () {
        await this.tab('Login').click();
    }

    static async openForms () {
        await this.tab('Forms').click();
    }

    static async openSwipe () {
        await this.tab('Swipe').click();
    }

    static async openDrag () {
        await this.tab('Drag').click();
    }

    static async waitForTabBarShown ():Promise<boolean|void> {
        return this.tab('Home').waitForDisplayed({
            timeout: 20000,
        });
    }
}
