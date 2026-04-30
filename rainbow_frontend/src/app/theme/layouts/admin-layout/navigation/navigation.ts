export interface NavigationItem {
  id: string;
  title: string;
  type: 'item' | 'collapse' | 'group';
  translate?: string;
  icon?: string;
  hidden?: boolean;
  url?: string;
  classes?: string;
  groupClasses?: string;
  exactMatch?: boolean;
  external?: boolean;
  target?: boolean;
  breadcrumbs?: boolean;
  children?: NavigationItem[];
  link?: string;
  description?: string;
  path?: string;
}

export const NavigationItems: NavigationItem[] = [
  {
    id: 'dashboard',
    title: 'Dashboard',
    type: 'group',
    icon: 'icon-navigation',
    children: [
      {
        id: 'dashboard',
        title: 'Home',
        type: 'item',
        classes: 'nav-item',
        url: '/dashboard',
        icon: 'dashboard',
        breadcrumbs: false
      }
    ]
  },
    {
    id: 'profile',
    title: 'Profile',
    type: 'group',
    icon: 'icon-navigation',
    children: [
      {
        id: 'profile',
        title: 'Profile',
        type: 'item',
        classes: 'nav-item',
        url: '/profile',
        icon: 'profile',
        breadcrumbs: false
      }
    ]
  },
    {
    id: 'contributions',
    title: 'Contributions',
    type: 'group',
    icon: 'icon-navigation',
    children: [
      {
        id: 'contributions',
        title: 'Contributions',
        type: 'item',
        classes: 'nav-item',
        url: '/contributions',
        icon: 'ant-design',
        breadcrumbs: false
      },
          {
        id: 'plans',
        title: 'Plans',
        type: 'item',
        classes: 'nav-item',
        url: '/plans',
        icon: 'dashboard',
        breadcrumbs: false
      }
    ]
  },
  // {
  //   id: 'plans',
  //   title: 'Plans',
  //   type: 'group',
  //   icon: 'icon-navigation',
  //   children: [
  //     {
  //       id: 'plans',
  //       title: 'Plans',
  //       type: 'item',
  //       classes: 'nav-item',
  //       url: '/plans',
  //       icon: 'dashboard',
  //       breadcrumbs: false
  //     }
  //   ]
  // },
    {
    id: 'employees',
    title: 'Employees',
    type: 'group',
    icon: 'icon-navigation',
    children: [
      {
        id: 'employees',
        title: 'Employees',
        type: 'item',
        classes: 'nav-item',
        url: '/employees',
        icon: 'profile',
        breadcrumbs: false
      },
        {
        id: 'employeement',
        title: 'Employment',
        type: 'item',
        classes: 'nav-item',
        url: '/employment',
        icon: 'dashboard',
        breadcrumbs: false
      }
    ]
  }


];
