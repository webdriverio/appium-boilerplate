import { DEFAULT_PIN } from '../helpers/Constants.js';

class AndroidSettings {
    /**
     * Get the platform version
     */
    private get platformVersion(): number {
        return parseInt(
            ('platformVersion' in driver.capabilities ? driver.capabilities['platformVersion'] : '9') as string,
            10,
        );
    }

    /**
     * Enable the finger print through the wizard
     */
    private async fingerPrintWizard(pin: number) {
        // There is a difference in the order the wizard in Android 10+ is executed
        if (this.platformVersion >= 10) {
            await this.postAndroidTenFingerPrintSetup(pin);
        } else {
            await this.preAndroidTenFingerPrintSetup(pin);
        }

        await this.touchFingerPrintSensor(pin);
        await this.waitAndTap('DONE');
    }

    /**
     * Pre Android 10 finger print setup steps
     */
    private async preAndroidTenFingerPrintSetup(pin: number){
        await this.waitAndTap('NEXT');
        await this.reEnterPin(pin);
    }

    /**
     * Post Android 10 finger print setup steps
     */
    private async postAndroidTenFingerPrintSetup(pin: number){
        await this.reEnterPin(pin);
        // As of Android 17 the fingerprint setup is opened directly, so there is no need to select `Pixel Imprint` first
        if (this.platformVersion >= 14 && this.platformVersion < 17) {
            await this.waitAndTap('Pixel Imprint');
        }
        if (this.platformVersion >= 12) {
            await this.waitAndTap('MORE');
            await this.waitAndTap('I AGREE');
        } else {
            await this.waitAndTap('NEXT');
        }
    }

    /**
     * Re-enter pin and submit screen
     */
    private async reEnterPin(pin: number) {
        // The text differs per Android version, Android 17 shows `Enter your device PIN`
        await (await this.findAndroidElementByMatchingText('(Re-enter your PIN|Enter your device PIN)')).waitForDisplayed({ timeout: 10*1000 });
        await this.executeAdbCommand(`input text ${pin} && input keyevent 66`);
    }

    /**
     * Touch the fingerprint sensor and enable it
     */
    private async touchFingerPrintSensor(touchCode: number) {
        // Touch the sensor for the first time to trigger finger print
        await (await this.findAndroidElementByMatchingText('Touch the sensor.*')).waitForDisplayed({ timeout: 10*1000 });
        await driver.fingerPrint(touchCode);

        // Add finger print
        await (await this.findAndroidElementByMatchingText('Put your finger.*')).waitForDisplayed({ timeout: 10*1000 });
        await driver.fingerPrint(touchCode);

        // Confirm finger print
        await (await this.findAndroidElementByMatchingText('Keep lifting.*')).waitForDisplayed({ timeout: 10*1000 });
        await driver.fingerPrint(touchCode);
    }

    /**
     * Execute ADB commands on the device
     */
    private async executeAdbCommand(adbCommand: string) {
        await driver.execute('mobile: shell', {
            command: adbCommand,
        });
    }

    /**
     * Find an Android element based on text that matches a regular expression which is case insensitive
     */
    async findAndroidElementByMatchingText(string: string, resourceId?: string) {
        // The optional resource id narrows the selector down when the same text is shown more than once on the screen
        const resourceIdSelector = resourceId ? `.resourceId("${resourceId}")` : '';
        const selector = `android=new UiSelector()${resourceIdSelector}.textMatches("(?i)${string}")`;

        return $(selector);
    }

    /**
     * Wait on an element
     */
    async waitForMatchingElement(string: string, resourceId?: string) {
        await (await this.findAndroidElementByMatchingText(string, resourceId)).waitForDisplayed({ timeout: 10*1000 });
    }
    /**
     * Wait and click on an element
     */
    async waitAndTap(string: string, resourceId?: string) {
        await this.waitForMatchingElement(string, resourceId);
        await (await this.findAndroidElementByMatchingText(string, resourceId)).click();
    }

    /**
     * Close the settings Screen lock notifications
     */
    async closeSettingsScreenLockNotifications(){
        try {
            if (await (await this.findAndroidElementByMatchingText('Set screen lock')).isDisplayed()){
                await $('android=new UiSelector().descriptionContains("Dismiss")').click();
                await $('android=new UiSelector().textMatches("(?i)Dismiss")').click();
            }
        } catch { /* do nothing */ }
    }

    /**
     * This is the core methods to enable FingerPrint for Android. It will walk through all steps to enable
     * FingerPrint on Android 9 (2018) till the latest one all automatically for you.
     */
    async enableBiometricLogin() {
        // Open the settings screen and set screen lock to pin
        await this.executeAdbCommand(
            `am start -a android.settings.SECURITY_SETTINGS && locksettings set-pin ${DEFAULT_PIN}`,
        );
        // As of Android 14 there is a new flow to enable finger print
        if (this.platformVersion >= 14) {
            // There might be two Device unlock options, the first is the notification, the second is the actual setting.
            // The actual setting is the one with the `android:id/title` resource id, so we use that to get a unique match
            const settingTitleId = 'android:id/title';
            // First wait for the right screen to be shown
            await this.waitForMatchingElement('Device unlock.*', settingTitleId);
            // Android 14 might have notifications that might block searching the right element, so we need to close them
            await this.closeSettingsScreenLockNotifications();
            await this.waitAndTap('Device unlock', settingTitleId);
            // The name of the setting differs per Android version, for example `Fingerprint Unlock` or `Fingerprint`
            await this.waitAndTap('.*Fingerprint.*', settingTitleId);
        } else {
            await this.waitAndTap('.*Fingerprint.*');
        }
        await this.fingerPrintWizard(DEFAULT_PIN);

    }
}

export default new AndroidSettings();
