import { isURL } from 'class-validator';
import * as Lodash from 'lodash';
import * as UserConstants from 'src/module/system/user/user.constant';

/**
 * Convert menu list to tree structure
 * @param arr
 */
export const buildMenus = (arr) => {
  // Ensure parent menus are sorted first
  arr.sort((a, b) => a.parentId - b.parentId);
  const kData = {}; // Object with id as key for temporary data storage
  const lData = []; // Final data array
  arr.forEach((m) => {
    m = {
      ...m,
      id: m.menuId,
      parentId: m.parentId,
    };
    kData[m.id] = {
      ...m,
      id: m.id,
      parentId: m.parentId,
    };
    if (m.parentId === 0) {
      lData.push(kData[m.id]);
    } else {
      kData[m.parentId] = kData[m.parentId] || {};
      kData[m.parentId].children = kData[m.parentId].children || [];
      kData[m.parentId].children.push(kData[m.id]);
    }
  });
  return formatTreeNodeBuildMenus(lData);
};

/**
 * Format menu data
 * @param arr
 * @param getId
 * @returns
 */
const formatTreeNodeBuildMenus = (menus: any[]): any[] => {
  return menus.map((menu) => {
    const router: any = {};
    router.hidden = menu.visible === '1';
    router.name = getRouteName(menu);
    router.path = getRouterPath(menu);
    router.component = getComponent(menu);
    router.query = menu.query;
    router.meta = setMeta(menu);

    if (menu.children && menu.children.length > 0 && menu.menuType === UserConstants.TYPE_DIR) {
      router.alwaysShow = true;
      router.redirect = 'noRedirect';
      router.children = formatTreeNodeBuildMenus(menu.children);
    } else if (isMenuFrame(menu)) {
      router.meta = null;
      const childrenList = [];
      const childrenRouter: any = {};
      childrenRouter.path = menu.path;
      childrenRouter.component = menu.component;
      childrenRouter.name = Lodash.capitalize(menu.path);
      childrenRouter.meta = setMeta(menu);
      childrenRouter.query = menu.query;
      childrenList.push(childrenRouter);
      router.children = childrenList;
    } else if (menu.parentId === 0 && isInnerLink(menu)) {
      router.meta = {
        name: menu.name,
        icon: menu.icon,
      };
      router.path = '/';
      const childrenList = [];
      const childrenRouter: any = {};
      childrenRouter.path = innerLinkReplaceEach(menu.path);
      childrenRouter.component = UserConstants.INNER_LINK;
      childrenRouter.name = Lodash.capitalize(menu.name);
      childrenRouter.meta = {
        name: menu.name,
        icon: menu.icon,
        path: menu.path,
      };
      childrenList.push(childrenRouter);
      router.children = childrenList;
    }

    return router;
  });
};

/**
 * Set meta info
 */
const setMeta = (menu) => {
  const meta = {
    title: menu.menuName,
    icon: menu.icon,
    noCache: menu.isCache === '1',
  };

  if (isURL(menu.link)) {
    meta['link'] = menu.link;
  }

  return meta;
};

/**
 * Get route name
 *
 * @param menu Menu info
 * @return Route name
 */
const getRouteName = (menu) => {
  let routerName = Lodash.capitalize(menu.path);
  // Non-external link and is a first-level directory (type: directory)
  if (isMenuFrame(menu)) {
    routerName = '';
  }
  return routerName;
};
/**
 * Check if menu is internal jump
 *
 * @param menu Menu info
 * @return Result
 */
const isMenuFrame = (menu): boolean => {
  return (
    menu.parentId === 0 &&
    menu.menuType === UserConstants.TYPE_MENU &&
    menu.isFrame === UserConstants.NO_FRAME
  );
};

/**
 * Check if it is an inner link component
 *
 * @param menu Menu info
 * @return Result
 */
const isInnerLink = (menu): boolean => {
  return menu.isFrame === UserConstants.NO_FRAME && isURL(menu.path);
};

/**
 * Check if it is a parent_view component
 *
 * @param menu Menu info
 * @return Result
 */
const isParentView = (menu): boolean => {
  return menu.parentId !== 0 && menu.menuType === UserConstants.TYPE_DIR;
};

/**
 * Get component info
 *
 * @param menu Menu info
 * @return Component info
 */
const getComponent = (menu): string => {
  let component = UserConstants.LAYOUT;
  if (menu.component && !isMenuFrame(menu)) {
    component = menu.component;
  } else if (!menu.component && menu.parentId !== 0 && isInnerLink(menu)) {
    component = UserConstants.INNER_LINK;
  } else if (!menu.component && isParentView(menu)) {
    component = UserConstants.PARENT_VIEW;
  }
  return component;
};

/**
 * Replace special characters in inner link domain
 *
 * @return Replaced inner link domain
 */
const innerLinkReplaceEach = (path: string): string => {
  const replacements = [
    ['http://', ''],
    ['https://', ''],
    ['www.', ''],
    ['.', '/'],
    [':', '/'],
  ];

  // Iterate through replacement rules and apply to path
  for (const [oldValue, newValue] of replacements) {
    path = path.replace(new RegExp(oldValue, 'g'), newValue);
  }

  return path;
};

/**
 * Get router path
 *
 * @param menu Menu info
 * @return Router path
 */
const getRouterPath = (menu): string => {
  let routerPath = menu.path;
  // Internal link opening external network mode
  if (menu.parentId !== 0 && isInnerLink(menu)) {
    routerPath = innerLinkReplaceEach(routerPath);
  }
  // Non-external link and is a first-level directory (type: directory)
  if (
    menu.parentId === 0 &&
    menu.menuType === UserConstants.TYPE_DIR &&
    menu.isFrame === UserConstants.NO_FRAME
  ) {
    routerPath = `/${menu.path}`;
  }
  // Non-external link and is a first-level directory (type: menu)
  else if (isMenuFrame(menu)) {
    routerPath = '/';
  }
  return routerPath;
};
