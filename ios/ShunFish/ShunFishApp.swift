import SwiftUI
import WebKit

@main
struct ShunFishApp: App {
    @AppStorage("serverURL") private var server = ""
    var body: some Scene {
        WindowGroup {
            if let url = URL(string: server), url.scheme == "https", url.host != nil {
                ContentView(url: url) { server = "" }
            } else {
                SetupView { server = $0 }
                    .onAppear {
                        if let configured = Bundle.main.object(forInfoDictionaryKey: "SHUN_FISH_URL") as? String,
                           let url = URL(string: configured), url.scheme == "https", url.host != nil {
                            server = configured
                        }
                    }
            }
        }
    }
}

struct SetupView: View {
    var connect: (String) -> Void
    @State private var value = ""
    @State private var error = false
    var body: some View {
        VStack(spacing: 20) {
            Image(systemName: "fish.fill")
                .font(.system(size: 64, weight: .light))
                .foregroundStyle(Color(red: 0.49, green: 0.88, blue: 0.82))
            Text("Shun Fish").font(.system(size: 42, weight: .bold, design: .serif))
            Text("Kết nối máy chủ Shun Fish").foregroundStyle(.secondary)
            TextField("https://…", text: $value)
                .textInputAutocapitalization(.never)
                .autocorrectionDisabled()
                .keyboardType(.URL)
                .padding(15)
                .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 18))
            if error { Text("Nhập địa chỉ HTTPS hợp lệ.").foregroundStyle(.orange) }
            Button {
                let text = value.trimmingCharacters(in: .whitespacesAndNewlines)
                guard let url = URL(string: text), url.scheme == "https", url.host != nil else {
                    error = true; return
                }
                connect(text)
            } label: {
                Text("Kết nối").font(.headline).frame(maxWidth: .infinity).padding(14)
            }
            .buttonStyle(.borderedProminent)
            .tint(Color(red: 0.1, green: 0.6, blue: 0.55))
        }.padding(30).frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(Color(red: 0.035, green: 0.137, blue: 0.184))
            .preferredColorScheme(.dark)
    }
}

struct ContentView: View {
    var url: URL
    var reset: () -> Void
    @State private var failure = false
    @State private var generation = UUID()
    var body: some View {
        ZStack {
            Color(red: 0.016, green: 0.11, blue: 0.14).ignoresSafeArea()
            FishWebView(url: url, failure: $failure).id(generation)
                .ignoresSafeArea(edges: .bottom)
            if failure {
                VStack(spacing: 15) {
                    Image(systemName: "wifi.slash").font(.largeTitle)
                    Text("Không kết nối được máy chủ").font(.headline)
                    Button("Thử lại") { failure = false; generation = UUID() }
                        .buttonStyle(.borderedProminent)
                    Button("Đổi máy chủ", action: reset).buttonStyle(.bordered)
                }.padding(24).background(.regularMaterial, in: RoundedRectangle(cornerRadius: 22))
            }
        }.preferredColorScheme(.dark)
    }
}

struct FishWebView: UIViewRepresentable {
    var url: URL
    @Binding var failure: Bool
    func makeCoordinator() -> Coordinator { Coordinator(parent: self) }
    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = .default()
        configuration.allowsInlineMediaPlayback = true
        let view = WKWebView(frame: .zero, configuration: configuration)
        view.navigationDelegate = context.coordinator
        view.uiDelegate = context.coordinator
        view.isOpaque = false
        view.backgroundColor = UIColor(red: 0.016, green: 0.11, blue: 0.14, alpha: 1)
        view.scrollView.backgroundColor = view.backgroundColor
        view.scrollView.contentInsetAdjustmentBehavior = .never
        view.scrollView.bounces = false
        view.scrollView.pinchGestureRecognizer?.isEnabled = false
        view.load(URLRequest(url: url))
        return view
    }
    func updateUIView(_ uiView: WKWebView, context: Context) {}
    class Coordinator: NSObject, WKNavigationDelegate, WKUIDelegate {
        let parent: FishWebView
        init(parent: FishWebView) { self.parent = parent }
        // Keep the fish form in place when a user opens an Aquadiction reference.
        func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                     for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
            guard action.targetFrame == nil, action.navigationType == .linkActivated,
                  action.sourceFrame.isMainFrame, webView.url?.host == parent.url.host,
                  let link = action.request.url, link.scheme == "https",
                  link.host == "aquadiction.world", link.port == nil,
                  link.user == nil, link.password == nil,
                  link.query == nil, link.fragment == nil,
                  link.path == "/endlers" || link.path.hasPrefix("/species-spotlight/") else { return nil }
            UIApplication.shared.open(link)
            return nil
        }
        func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
            if (error as NSError).code != NSURLErrorCancelled { DispatchQueue.main.async { self.parent.failure = true } }
        }
        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) { DispatchQueue.main.async { self.parent.failure = false } }
        func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
            present(title: "Shun Fish", message: message, confirm: false) { _ in completionHandler() }
        }
        func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
            present(title: "Shun Fish", message: message, confirm: true, completion: completionHandler)
        }
        private func present(title: String, message: String, confirm: Bool, completion: @escaping (Bool) -> Void) {
            let alert = UIAlertController(title: title, message: message, preferredStyle: .alert)
            if confirm { alert.addAction(UIAlertAction(title: "Hủy", style: .cancel) { _ in completion(false) }) }
            alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completion(true) })
            let root = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.flatMap { $0.windows }.first(where: { $0.isKeyWindow })?.rootViewController
            var top = root
            while let next = top?.presentedViewController { top = next }
            guard let top = top else { completion(false); return }
            top.present(alert, animated: true)
        }
    }
}
