import { theme } from 'antd';
import type { ConfigProviderProps } from 'antd';
import { createStaticStyles } from 'antd-style';
import clsx from 'clsx';

const styles = createStaticStyles(({ css }) => {
  return {
    buttonPrimary: css`
      background-color: #fafafa;
      color: #09090b;
      border: 1px solid #fafafa;
      font-weight: 500;
    `,
    buttonDefault: css`
      background-color: #18181b;
      color: #fafafa;
      border: 1px solid #27272a;
      font-weight: 500;
    `,
    buttonDanger: css`
      background-color: #ef4444;
      color: #ffffff;
      border: 1px solid #ef4444;
    `,
    inputRoot: css`
      background-color: #09090b;
      border-color: #27272a;
    `,
    inputElement: css`
      color: #fafafa;
    `,
    inputError: css`
      border-color: #ef4444;
    `,
    selectRoot: css`
      background-color: #09090b;
      border-color: #27272a;
    `,
    selectPopup: css`
      background-color: #18181b;
      border-radius: 8px;
      box-shadow:
        0 10px 15px -3px rgba(0, 0, 0, 0.5),
        0 4px 6px -4px rgba(0, 0, 0, 0.5);
    `,
  };
});

const darkConfig: ConfigProviderProps = {
  theme: {
    algorithm: theme.darkAlgorithm,
    token: {
      colorPrimary: '#fafafa',
      colorSuccess: '#22c55e',
      colorWarning: '#f97316',
      colorError: '#ef4444',
      colorInfo: '#fafafa',

      colorTextBase: '#fafafa',
      colorText: '#fafafa',
      colorTextSecondary: '#a1a1aa',
      colorTextTertiary: '#71717a',
      colorTextQuaternary: '#52525b',
      colorTextDisabled: '#52525b',

      colorBgBase: '#09090b',
      colorBgLayout: '#09090b',
      colorBgContainer: '#1a1a1a',
      colorBgElevated: '#1a1a1a',
      colorBgSpotlight: '#171717',
      colorBgMask: 'rgba(0,0,0,0.6)',

      colorBorder: '#27272a',
      colorBorderSecondary: '#18181b',

      colorPrimaryBg: '#18181b',
      colorPrimaryBgHover: '#27272a',
      colorPrimaryBorder: '#27272a',
      colorPrimaryBorderHover: '#3f3f46',
      colorPrimaryHover: '#e5e5e5',
      colorPrimaryActive: '#fafafa',

      colorErrorBg: '#450a0a',
      colorErrorBgHover: '#7f1d1d',
      colorErrorBorder: '#991b1b',

      borderRadius: 6,
      borderRadiusXS: 2,
      borderRadiusSM: 4,
      borderRadiusLG: 10,

      boxShadow: '0 1px 3px rgba(0,0,0,0.6), 0 1px 2px rgba(0,0,0,0.4)',
      boxShadowSecondary: '0 10px 15px rgba(0,0,0,0.6)',
    },

    components: {
      Menu: {
        /* ---------- Popup ---------- */
        dropdownWidth: 200,
        zIndexPopup: 1050,
        popupBg: '#18181b',
        darkPopupBg: '#18181b',

        /* ---------- Group ---------- */
        groupTitleColor: '#71717a',
        darkGroupTitleColor: '#71717a',
        groupTitleFontSize: 12,
        groupTitleLineHeight: '20px',

        /* ---------- Item Shape ---------- */
        itemBorderRadius: 6,
        subMenuItemBorderRadius: 6,
        horizontalItemBorderRadius: 6,

        /* ---------- Item Size ---------- */
        itemHeight: 40,
        itemMarginInline: 4,
        itemMarginBlock: 4,
        itemPaddingInline: 12,
        horizontalLineHeight: '40px',

        /* ---------- Icon ---------- */
        iconSize: 16,
        collapsedIconSize: 18,
        iconMarginInlineEnd: 8,

        /* ---------- Text ---------- */
        itemColor: '#a1a1aa',
        itemHoverColor: '#a1a1aa',
        itemSelectedColor: '#a1a1aa',
        itemDisabledColor: '#52525b',

        horizontalItemHoverColor: '#fafafa',
        horizontalItemSelectedColor: '#fafafa',

        subMenuItemSelectedColor: '#fafafa',

        /* ---------- Background ---------- */
        itemBg: 'transparent',
        subMenuItemBg: 'transparent',

        itemHoverBg: '#27272a',
        itemActiveBg: '#27272a',
        itemSelectedBg: '#27272a',

        horizontalItemHoverBg: '#27272a',
        horizontalItemSelectedBg: '#27272a',

        /* ---------- Active Bar ---------- */
        activeBarWidth: 3,
        activeBarHeight: 20,
        activeBarBorderWidth: 0,

        /* ---------- Danger ---------- */
        dangerItemColor: '#ef4444',
        dangerItemHoverColor: '#f87171',
        dangerItemSelectedColor: '#fecaca',

        dangerItemActiveBg: 'rgba(239,68,68,0.15)',
        dangerItemSelectedBg: 'rgba(239,68,68,0.2)',

        /* ---------- Dark Mode Explicit ---------- */
        darkItemColor: '#a1a1aa',
        darkItemHoverColor: '#fafafa',
        darkItemSelectedColor: '#fafafa',
        darkItemDisabledColor: '#52525b',

        darkItemBg: '#000',
        darkSubMenuItemBg: 'transparent',

        darkItemHoverBg: '#27272a',
        darkItemSelectedBg: '#27272a',

        darkDangerItemColor: '#ef4444',
        darkDangerItemHoverColor: '#f87171',
        darkDangerItemSelectedColor: '#fecaca',
        darkDangerItemActiveBg: 'rgba(239,68,68,0.15)',
        darkDangerItemSelectedBg: 'rgba(239,68,68,0.2)',

        /* ---------- Layout ---------- */
        collapsedWidth: 64,
      },
      Button: {
        textTextColor: '#fff',
        primaryShadow: 'none',
        defaultShadow: 'none',
        dangerShadow: 'none',
        defaultBorderColor: '#27272a',
        defaultBg: '#18181b',
        defaultColor: '#fafafa',
        defaultHoverBg: '#27272a',
        defaultHoverBorderColor: '#3f3f46',
        defaultHoverColor: '#fafafa',
        borderRadius: 6,
      },
      Input: {
        activeShadow: 'none',
        hoverBorderColor: '#3f3f46',
        activeBorderColor: '#fafafa',
        borderRadius: 6,
      },
      Select: {
        optionSelectedBg: '#27272a',
        optionActiveBg: '#18181b',
        optionSelectedFontWeight: 500,
        borderRadius: 6,
      },
      Modal: {
        borderRadiusLG: 12,
      },
      Progress: {
        defaultColor: '#fafafa',
        remainingColor: '#27272a',
      },
    },
  },
  tooltip: {
    arrow: false,
  },
  button: {
    classNames: ({ props }) => ({
      root: clsx(
        props.type === 'primary' && styles.buttonPrimary,
        props.type === 'default' && styles.buttonDefault,
        props.danger && styles.buttonDanger,
      ),
    }),
  },

  input: {
    classNames: ({ props }) => ({
      root: clsx(styles.inputRoot, props.status === 'error' && styles.inputError),
      input: styles.inputElement,
    }),
  },

  select: {
    classNames: {
      root: styles.selectRoot,
    },
  },
  menu: {
    styles: (info) => {
      if (info?.props?.inlineCollapsed) {
        return {
          item: {
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: 40,
            height: 40,
            padding: 0,
            margin: '4px auto',
          },
          itemContent: {
            display: 'none',
          },
          root: {
            width: 60,
            border: 0,
          },
        };
      }
      return {
        item: {
          padding: '0 16px',
        },
      };
    },
  },
};

export default darkConfig;
