import { createStaticStyles } from 'antd-style';

export const styles = createStaticStyles(({ css }) => {
  return {
    edit: css`
      &.bn-mantine[data-color-scheme='light'] {
        --wiki-code-block-bg-fallback: #f7f6f3;
        --wiki-code-block-text-fallback: #24292f;
        /* Light mode colors */
        --bn-colors-editor-text: #3f3f3f;
        --bn-colors-editor-background: #ffffff;
        --bn-colors-menu-text: #3f3f3f;
        --bn-colors-menu-background: #ffffff;
        --bn-colors-tooltip-text: #3f3f3f;
        --bn-colors-tooltip-background: #efefef;
        --bn-colors-hovered-text: #3f3f3f;
        --bn-colors-hovered-background: #f5f5f5;
        --bn-colors-selected-text: #ffffff;
        --bn-colors-selected-background: #3f3f3f;
        --bn-colors-disabled-text: #afafaf;
        --bn-colors-disabled-background: #efefef;
        --bn-colors-shadow: #cfcfcf;
        --bn-colors-border: #efefef;
        --bn-colors-side-menu: #cfcfcf;
        --bn-colors-highlights-gray-text: #9b9a97;
        --bn-colors-highlights-gray-background: #ebeced;
        --bn-colors-highlights-brown-text: #64473a;
        --bn-colors-highlights-brown-background: #e9e5e3;
        --bn-colors-highlights-red-text: #e03e3e;
        --bn-colors-highlights-red-background: #fbe4e4;
        --bn-colors-highlights-orange-text: #d9730d;
        --bn-colors-highlights-orange-background: #f6e9d9;
        --bn-colors-highlights-yellow-text: #dfab01;
        --bn-colors-highlights-yellow-background: #fbf3db;
        --bn-colors-highlights-green-text: #4d6461;
        --bn-colors-highlights-green-background: #ddedea;
        --bn-colors-highlights-blue-text: #0b6e99;
        --bn-colors-highlights-blue-background: #ddebf1;
        --bn-colors-highlights-purple-text: #6940a5;
        --bn-colors-highlights-purple-background: #eae4f2;
        --bn-colors-highlights-pink-text: #ad1a72;
        --bn-colors-highlights-pink-background: #f4dfeb;
        --bn-font-family:
          'Inter', 'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Open Sans', 'Segoe UI',
          'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
          sans-serif;
        --bn-border-radius: 6px;
      }

      &.bn-mantine[data-color-scheme='dark'] {
        --wiki-code-block-bg-fallback: #161616;
        --wiki-code-block-text-fallback: #e6edf3;
        --bn-colors-editor-text: #e0e0e0;
        --bn-colors-editor-background: #171717;
        --bn-colors-menu-text: #e0e0e0;
        --bn-colors-menu-background: #1f1f1f;
        --bn-colors-tooltip-text: #e0e0e0;
        --bn-colors-tooltip-background: #2a2a2a;
        --bn-colors-hovered-text: #e0e0e0;
        --bn-colors-hovered-background: #2a2a2a;
        --bn-colors-selected-text: #1f1f1f;
        --bn-colors-selected-background: #e0e0e0;
        --bn-colors-disabled-text: #808080;
        --bn-colors-disabled-background: #2a2a2a;
        --bn-colors-shadow: #0a0a0a;
        --bn-colors-border: #2a2a2a;
        --bn-colors-side-menu: #2a2a2a;
        --bn-colors-highlights-gray-text: #b0afac;
        --bn-colors-highlights-gray-background: #2a2927;
        --bn-colors-highlights-brown-text: #dab39d;
        --bn-colors-highlights-brown-background: #3d3430;
        --bn-colors-highlights-red-text: #ff6b6b;
        --bn-colors-highlights-red-background: #4a2424;
        --bn-colors-highlights-orange-text: #ff9d4d;
        --bn-colors-highlights-orange-background: #4a3820;
        --bn-colors-highlights-yellow-text: #ffd700;
        --bn-colors-highlights-yellow-background: #4a4220;
        --bn-colors-highlights-green-text: #7ec8a3;
        --bn-colors-highlights-green-background: #2a3d36;
        --bn-colors-highlights-blue-text: #52b6ff;
        --bn-colors-highlights-blue-background: #1d3a4a;
        --bn-colors-highlights-purple-text: #b59eff;
        --bn-colors-highlights-purple-background: #3a2a4a;
        --bn-colors-highlights-pink-text: #ff6bb8;
        --bn-colors-highlights-pink-background: #4a2a3a;
      }

      /** global **/

      .bn-suggestion-menu {
        padding: 6px;
      }

      .bn-side-menu .mantine-UnstyledButton-root:not(.mantine-Menu-item) svg {
        width: 20px;
        height: 20px;
      }

      .bn-suggestion-menu-item {
        margin-bottom: 4px;
      }

      .bn-block-content[data-content-type='toggleListItem'] .bn-inline-content::before {
        white-space: nowrap;
      }

      .bn-suggestion-menu-item {
        height: 44px;
        padding: 2px 8px;
        border-radius: var(--bn-border-radius);
      }

      .bn-mt-suggestion-menu-item-title {
        font-size: 14px;
        line-height: 22px;
      }

      .bn-mt-suggestion-menu-item-subtitle {
        font-size: 12px;
        color: var(--bn-colors-highlights-gray-text);
        line-height: 20px;
      }

      .bn-mt-suggestion-menu-item-section[data-position='left'] {
        background-color: var(--bn-colors-editor-background);
        border: 1px solid var(--bn-colors-border);
        color: var(--bn-colors-highlights-gray-text);
        width: 28px;
        padding: 6px;
        height: 28px;
        border-radius: var(--bn-border-radius);
      }

      .bn-mt-suggestion-menu-item-section[data-position='right'] {
        .mantine-Badge-root {
          font-weight: 400;
          border-radius: var(--bn-border-radius);
          background-color: var(--bn-colors-disabled-background);
        }

        .bn-suggestion-menu-label {
          font-size: 12px;
          color: var(--bn-colors-highlights-gray-text);
        }
      }

      /* AI  */

      .bn-combobox {
        .bn-combobox-input .mantine-Input-input.mantine-TextInput-input {
          height: 40px !important;
        }

        .bn-suggestion-menu-item {
          height: 34px;
          gap: 2px;
          padding: 2px 8px;
          border-radius: var(--bn-border-radius);
        }

        .bn-suggestion-menu-item {
          margin-bottom: 0px;
        }
      }

      /* Code block theming */

      .bn-block-content[data-content-type='codeBlock'] pre,
      .bn-block-content[data-content-type='codeBlock'] {
        background-color: var(--prosemirror-highlight-bg, var(--wiki-code-block-bg-fallback));
        color: var(--prosemirror-highlight, var(--wiki-code-block-text-fallback));
      }

      /* Code block padding, margin, border-radius, and font-size adjustments */

      .bn-block-content[data-content-type='codeBlock'] pre {
        padding: 22px 16px 46px 16px;
        border-radius: 8px;
        font-size: 13px;
        line-height: 1.5;
      }

      .bn-block-content[data-content-type='codeBlock'] {
        margin: 6px 0;
        border-radius: 8px;
        position: relative;
      }

      &.bn-mantine[data-color-scheme='light'] .bn-block-content[data-content-type='codeBlock'] pre,
      &.bn-mantine[data-color-scheme='light'] .bn-block-content[data-content-type='codeBlock'] {
        background-color: var(--wiki-code-block-bg-fallback);
      }

      &.bn-mantine[data-color-scheme='light']
        .bn-block-content[data-content-type='codeBlock']
        > div
        > select {
        color: #333333;
      }
    `,
  };
});
