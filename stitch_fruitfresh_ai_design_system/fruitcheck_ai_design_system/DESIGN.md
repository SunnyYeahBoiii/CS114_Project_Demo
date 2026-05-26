---
name: FruitCheck AI Design System
colors:
  surface: '#FFFFFF'
  surface-dim: '#d4ddd0'
  surface-bright: '#f3fcef'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#edf6ea'
  surface-container: '#e8f0e4'
  surface-container-high: '#e2ebde'
  surface-container-highest: '#dce5d9'
  on-surface: '#161d16'
  on-surface-variant: '#3d4a3d'
  inverse-surface: '#2a322a'
  inverse-on-surface: '#ebf3e7'
  outline: '#6d7b6c'
  outline-variant: '#bccbb9'
  surface-tint: '#006e2f'
  primary: '#006e2f'
  on-primary: '#ffffff'
  primary-container: '#22c55e'
  on-primary-container: '#004b1e'
  inverse-primary: '#4ae176'
  secondary: '#735c00'
  on-secondary: '#ffffff'
  secondary-container: '#fed01b'
  on-secondary-container: '#6f5900'
  tertiary: '#9e4036'
  on-tertiary: '#ffffff'
  tertiary-container: '#ff8b7c'
  on-tertiary-container: '#76231b'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#6bff8f'
  primary-fixed-dim: '#4ae176'
  on-primary-fixed: '#002109'
  on-primary-fixed-variant: '#005321'
  secondary-fixed: '#ffe083'
  secondary-fixed-dim: '#eec200'
  on-secondary-fixed: '#231b00'
  on-secondary-fixed-variant: '#574500'
  tertiary-fixed: '#ffdad5'
  tertiary-fixed-dim: '#ffb4a9'
  on-tertiary-fixed: '#410001'
  on-tertiary-fixed-variant: '#7f2a21'
  background: '#F8FAFC'
  on-background: '#161d16'
  surface-variant: '#dce5d9'
  danger: '#B91C1C'
  rotten-dark: '#7C2D12'
  text-primary: '#0F172A'
  text-secondary: '#64748B'
  border: '#E2E8F0'
  success-subtle: '#F0FDF4'
  success-border: '#BBF7D0'
  danger-subtle: '#FEF2F2'
  danger-border: '#FECACA'
typography:
  page-title:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
  section-title:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: '1.4'
  body:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  caption:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.4'
  button-label:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: '1'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 8px
  sm: 16px
  md: 24px
  lg: 32px
  xl: 48px
  container-max: 640px
---

# Design System — Fruit Freshness Classifier (FruitCheck AI)

## 1. Tổng quan
Ứng dụng web phân loại trái cây thành `Healthy` hoặc `Rotten` sử dụng Machine Learning. Giao diện tập trung vào sự đơn giản, trực quan và tốc độ.

## 2. Nhận diện thương hiệu
- **Tên:** FruitCheck AI (Nhận diện trái cây tươi/hỏng)
- **Tagline:** Chụp ảnh hoặc tải ảnh trái cây để kiểm tra tình trạng tươi/hỏng.
- **Logo:** 🍏✓ FruitCheck AI (Icon xanh #22C55E, Text đen #0F172A)

## 3. Ngôn ngữ thiết kế
- **Phong cách:** Clean, Modern, Fresh, Friendly, Agriculture-tech.
- **Cảm giác:** Sạch sẽ, tự nhiên, đáng tin cậy.

## 4. Bảng màu (Tokens)
- `primary`: #22C55E (Fresh Green - Healthy)
- `secondary`: #FACC15 (Fruit Yellow - Processing)
- `danger`: #B91C1C (Rotten Red)
- `rotten-dark`: #7C2D12 (Rotten Brown)
- `background`: #F8FAFC
- `surface`: #FFFFFF
- `text-primary`: #0F172A
- `text-secondary`: #64748B
- `border`: #E2E8F0

## 5. Hệ thống Typography
- **Font:** Inter (Sans-serif)
- **Page Title:** 32px / Bold (700) / LH 1.2
- **Section Title:** 20px / Semi-Bold (600)
- **Body Text:** 16px / Regular (400) / LH 1.6
- **Caption:** 14px / Regular / #64748B

## 6. Thành phần giao diện (Components)
- **Upload Card:** Bo góc 24px, viền dashed 2px, nền trắng, hover xanh nhạt.
- **Predict Button:** Nền xanh #22C55E, bo góc 12px, font-weight 600.
- **Result Card (Healthy):** Nền #F0FDF4, viền #BBF7D0, chữ xanh đậm.
- **Result Card (Rotten):** Nền #FEF2F2, viền #FECACA, chữ đỏ đậm.
- **Confidence Bar:** Progress bar hiển thị độ tin cậy (Xanh cho Healthy, Đỏ/Nâu cho Rotten).

## 7. Trạng thái ứng dụng
1. **Initial:** Chưa có ảnh (Upload card + Camera button).
2. **Selected:** Đã có ảnh preview (Nút phân loại).
3. **Loading:** Đang phân tích (Spinner/Loading text).
4. **Success:** Hiển thị kết quả & Độ tin cậy.
5. **Error:** Thông báo lỗi & Thử lại.