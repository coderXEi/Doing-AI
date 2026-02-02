#### 💻 Change Type

<!-- For change type, change [ ] to [x]. -->

- [x] ✨ feat
- [ ] 🐛 fix
- [ ] 📝 docs
- [ ] 💄 style
- [ ] ♻️ refactor
- [ ] ⚡️ perf
- [ ] ✅ test
- [ ] 👷 build
- [ ] 🤖 ci
- [ ] 🐳 chore
- [ ] 🔙 revert
- [ ] 📚 types

#### 🔀 Description of Change

<!-- Thank you for your Pull Request. Please provide a description above. -->

| Language   | Change |
| ---------- | ------ |
| 🇺🇸 English | Added a comprehensive document sharing panel component with flexible sharing settings, including share link generation, scope configuration (workspace members/public access/collaborators only), password protection, QR code display, and search visibility options. The document page has been optimized with a streamlined UI and improved collaboration features. |
| 🇨🇳 Chinese | 新增完整的文档分享面板组件，支持灵活的分享设置，包括分享链接生成、分享范围配置（空间成员/公开访问/仅协作者）、密码保护、二维码显示以及搜索可见性选项。同时优化了文档页面的用户界面和协作功能。 |

#### 🧪 How to Test

<!-- Please describe how you tested your changes -->

<!-- For AI features, please include test prompts or scenarios -->

- [x] Tested locally
- [ ] Added/updated tests
- [x] No tests needed

**Test Scenarios:**

1. **Share Panel Display**
   - Navigate to any document page
   - Click the "Share" button
   - Verify the share panel appears correctly

2. **Share Link Copy**
   - Open share panel
   - Click copy button
   - Verify link is copied to clipboard

3. **QR Code Display**
   - Open share panel
   - Click QR code icon
   - Verify QR code section expands

4. **Share Scope Settings**
   - Navigate to "分享范围" (Share Scope) in share panel
   - Test switching between options:
     - 空间所有成员可访问
     - 所有人可见
     - 仅协作者可访问

5. **Password Protection**
   - Navigate to "密码访问" (Password Access) in share panel
   - Set a password (min 6 characters)
   - Confirm password
   - Verify password protection is enabled

6. **Allow Search Toggle**
   - Toggle the "允许空间内搜索" switch
   - Verify state persists

7. **Close/Reopen Public Share**
   - Click "关闭公开分享" to disable public access
   - Verify UI shows "公开分享已关闭"
   - Click "重新开启公开分享" to re-enable
   - Verify share panel returns to normal state

#### 📸 Screenshots / Videos

<!-- If this PR includes UI changes, please provide screenshots or videos -->

| Before | After |
| ------ | ----- |
| N/A (New Feature) | Share button added to document header with Popover-triggered share panel |

#### 📝 Additional Information

<!-- Add any other context about the Pull Request here. -->

**Files Changed:**
- `apps/web/src/app/[locale]/(workspace)/wiki/[documentId]/page.tsx` - Document page with Share button
- `apps/web/src/app/[locale]/(workspace)/wiki/[documentId]/share.tsx` - New share panel component (537 lines)

**Key Features:**
- 🎨 Modern UI with gradient backgrounds and smooth animations
- 📱 Responsive design with mobile support
- 🔐 Password protection with validation (min 6 characters)
- 🔗 Copy link to clipboard with visual feedback
- 📱 QR code display for mobile access
- 🔄 Real-time collaboration indicator
- 🌐 Multi-language support (Chinese UI)
- ♿ Accessible with proper ARIA attributes
- 🎯 Clean, professional design following project design system

**Technical Notes:**
- Uses React hooks for state management (useState, useEffect, useMemo)
- Implements debounced title saving (800ms)
- Integrates with Yjs for real-time collaboration
- Follows component naming conventions (PascalCase)
- Uses Lucide React icons throughout
- Responsive layout with Tailwind CSS
