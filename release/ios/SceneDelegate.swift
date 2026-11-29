import UIKit
import Capacitor
import WebKit

class SceneDelegate: UIResponder, UIWindowSceneDelegate {

    var window: UIWindow?

    private let thariDarkColor = UIColor(red: 10.0 / 255.0, green: 13.0 / 255.0, blue: 16.0 / 255.0, alpha: 1.0)

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        let window = UIWindow(windowScene: windowScene)
        window.backgroundColor = thariDarkColor
        window.rootViewController = CAPBridgeViewController()
        self.window = window
        window.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func sceneWillEnterForeground(_ scene: UIScene) {
        DispatchQueue.main.async { [weak self] in
            self?.applyDarkNativeStyling()
        }
    }

    func sceneDidBecomeActive(_ scene: UIScene) {
        DispatchQueue.main.async { [weak self] in
            self?.applyDarkNativeStyling()
        }
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }

    private func applyDarkNativeStyling() {
        window?.backgroundColor = thariDarkColor
        guard let rootVC = window?.rootViewController as? CAPBridgeViewController,
              rootVC.isViewLoaded else {
            return
        }
        rootVC.view.backgroundColor = thariDarkColor
        if let webView = rootVC.webView {
            webView.isOpaque = false
            webView.backgroundColor = thariDarkColor
            webView.scrollView.backgroundColor = thariDarkColor
            webView.scrollView.bounces = false
            webView.scrollView.showsVerticalScrollIndicator = false
            webView.scrollView.showsHorizontalScrollIndicator = false
            webView.scrollView.contentInsetAdjustmentBehavior = .never
        }
    }
}
