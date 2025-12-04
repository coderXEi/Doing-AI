export default {
  /**
   * Website title
   */
  title: import.meta.env.VITE_APP_TITLE,
  /**
   * Sidebar theme: theme-dark or theme-light
   */
  sideTheme: 'theme-dark',
  /**
   * Show system layout settings
   */
  showSettings: false,

  /**
   * Show top navigation
   */
  topNav: false,

  /**
   * Show tagsView
   */
  tagsView: true,

  /**
   * Fixed header
   */
  fixedHeader: false,

  /**
   * Show sidebar logo
   */
  sidebarLogo: true,

  /**
   * Show dynamic title
   */
  dynamicTitle: false,

  /**
   * @type {string | array} 'production' | ['production', 'development']
   * @description Need show err logs component.
   * The default is only used in the production env
   * If you want to also use it in dev, you can pass ['production', 'development']
   */
  errorLog: 'production'
}
