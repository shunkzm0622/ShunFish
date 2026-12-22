# Shun Fish

Goldfish management & growth tracking — dành cho người nuôi cá vàng Oranda Short Tail.

## Thiết kế giao diện

Premium Aquatic / Liquid Glass: Deep Ocean #09232F, Aqua #7CE0D2, Pearl #F5F5EE, Oranda #F5A15F. 5 tab: Trang chủ, Cá thể, Chụp ảnh, Hồ cá, Thêm. Những mockup sau là tiêu chuẩn thiết kế, không phải ảnh chụp bản đã triển khai.

![Trang chủ, Fish Passport, Ghost Overlay, Growth Studio](docs/mockups/01-core.webp)
![Quản lý hồ, AI Fish Doctor, Smart Camera, Digital Show](docs/mockups/02-care.webp)
![Light Mode, Monthly Recap, Fish Memorial, Widget](docs/mockups/03-light.webp)

## Web v0.1.0

- Hồ sơ cá thể, Fish Passport, ảnh gốc và ảnh đã xử lý do người dùng cung cấp, nhật ký, số đo thủ công.
- Hồ cá, cho ăn, thay nước, ghi nhận chất lượng nước trong nhật ký, Monthly Recap, Fish Memorial, chi phí.
- Light/Dark Mode, đồng bộ dữ liệu từ D1, R2 lưu media, xuất JSON.
- Cloudflare Access email OTP; sao lưu D1 mỗi ngày (media lưu riêng trong R2).

## Kiến trúc và triển khai

- Cloudflare Worker: `web/worker.mjs`, giao diện `web/index.html`.
- D1: `web/schema.sql`, binding `DB`. R2: binding `MEDIA`.
- Cấu hình riêng trong môi trường Worker: `ACCESS_ISSUER` (HTTPS team domain), `ACCESS_AUDIENCE` (Access application AUD), `APP_HOSTNAME` (hostname ứng dụng). Không lưu thông tin tài khoản, email, dữ liệu người dùng hoặc token trên GitHub.
- Bắt buộc bật Cloudflare Access bảo vệ hostname; tắt preview URLs. Worker kiểm tra chữ ký JWT và audience, origin của yêu cầu thay đổi dữ liệu.
- Tạo lại module HTML: `node scripts/build.mjs`.
- Chạy kiểm tra cú pháp và bảo mật cơ bản: `node --test tests/worker.test.mjs`.
- Cron: `0 18 * * *` (01:00 giờ Việt Nam).
- Không tự động triển khai từ repo; production hiện hành không bị thay đổi khi lưu mã nguồn này.

## Roadmap

- AI nhận diện cá / Fish Fingerprint, crop và xóa nền, Ghost Overlay trực tiếp, Smart Measure, Color Evolution, Oranda Form Analysis.
- Smart Video, video trưởng thành, AI Fish Doctor, AI Chat, liên kết chi phí Shun Home.
- Sao lưu đầy đủ và phục hồi, offline sync, iOS native IPA, Widget, chia sẻ Fish Passport nâng cao.
- Tự động phát hành bản build iOS sau khi dự án Xcode và signing được chuẩn bị.

## Web v0.2.0 and iOS preview
The UI now follows the twelve approved mobile mockups, with photo-first cards, fixed five-tab navigation and glass controls. Demo is explicitly separate; edits are not persisted in demo mode.

New: live Ghost Overlay camera (permission required), manual crop and brush background erasure, dual image save, growth comparison and chart, calibrated measurement calculator, pixel-based color breakdown, video export where supported, structured water readings, AI analysis screens (Workers AI binding required). AI suggestions are not validated identification or veterinary diagnoses. Cloudflare backup remains record-only; Shun Home write integration, automatic subject segmentation, offline sync, Widget and advanced fingerprint matching remain planned.

The iOS folder builds a SwiftUI host for the same web UI using WKWebView. Github Actions generates an unsigned IPA for signing/sideloading. Configure repository variable SHUN_FISH_URL or input the HTTPS server on first launch. Native widget and offline database are not implemented. No paid Apple Developer membership is required for the unsigned build, but the device requires valid signing for installation.

## Web v0.2.1 — no OTP or PIN

The public root serves the app in read-only demo mode without a login screen. Private workspace access uses a high-entropy private launch URL fragment exchanged for a Secure, HttpOnly, SameSite cookie. Set PRIVATE_LINK_KEY as a Worker secret; never commit it or share the link publicly. Without a valid cookie the private records, media and AI endpoints deny access. Disable Cloudflare Access only for this app after deploying and testing the replacement protection. D1, R2 and backups remain unchanged.

## Web v0.3.0 — Impeccable refinement
Focused detail screens hide the root navigation, back restores the previous scroll position, consistent hit targets and focus states, image loading/error states, search, photo pair save with retry/undo, calibration point measurement, longitudinal color comparison, monthly recap, digital show, memorial, tank photo and custom water thresholds. All existing D1/R2 records, scheduled backup and private launch cookie remain compatible. Demo images use clearly labelled illustrative variants of the original synthetic image, not real fish histories. Camera editing retains the draft in memory until saved or discarded; browser reload/offline draft persistence is not guaranteed. Automatic background segmentation and native widget are not part of this implementation. Device camera and media export depend on WebKit capabilities.

## Web 0.4.0 and iOS build 3 — Endler library

Open **Cá thể → Thư viện Endler** or **Thêm → Thư viện Endler**. The public route `/?view=endlers` also works in read-only demo mode. In a connected workspace, use + to start a new fish with its breed filled in or choose a line from the existing fish form. The free-text breed field remains available. Fish Passport links to the corresponding Aquadiction profile. Growth Studio hides Oranda-specific analysis for Endlers.

The seven outbound links in `web/endlers.js` are maintained manually. Illustrative icons are original. No scraping, imported photos, external requests while searching, or user data in links. iOS build 3 opens these references in the system browser. The integration reuses the existing breed field and needs no database migration. Run `node scripts/build.mjs`, `node --test tests/worker.test.mjs` and `node tests/responsive.mjs` (Playwright with Chromium). The browser tests use mocked records and intercept external navigation.
