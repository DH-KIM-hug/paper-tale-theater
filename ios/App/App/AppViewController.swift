import UIKit
import Capacitor

class AppViewController: CAPBridgeViewController {
    // Capacitor가 공통 방향 목록만 읽어도 iPad에서는 세로 화면을 유지한다.
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask {
        UIDevice.current.userInterfaceIdiom == .pad ? .all : super.supportedInterfaceOrientations
    }

    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(StorePlugin())
        bridge?.registerPluginInstance(BedtimeAudioPlugin())
    }
}
