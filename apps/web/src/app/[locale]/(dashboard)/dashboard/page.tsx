import { Button, Flex, Dropdown, Space } from 'antd';
import type { MenuProps } from 'antd';

const items: MenuProps['items'] = [
  {
    key: '1',
    label: (
      <a target="_blank" rel="noopener noreferrer" href="https://www.antgroup.com">
        1st menu item
      </a>
    ),
  },
  {
    key: '2',
    label: (
      <a target="_blank" rel="noopener noreferrer" href="https://www.aliyun.com">
        2nd menu item
      </a>
    ),
  },
  {
    key: '3',
    label: (
      <a target="_blank" rel="noopener noreferrer" href="https://www.luohanacademy.com">
        3rd menu item
      </a>
    ),
  },
];

const Dashboard = () => {
  const dashboardFirst = [...Array.from({ length: 4 })];
  const dashboardSecond = [...Array.from({ length: 2 })];

  return (
    <div className="flex flex-1">
      <div className="p-2 md:p-10 rounded-tl-2xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 flex flex-col gap-2 flex-1 w-full h-full">
        <div className="flex gap-2">
          {dashboardFirst.map((v, i) => (
            <div
              key={`first-array${i}`}
              className="h-20 w-full rounded-lg  bg-gray-100 dark:bg-neutral-800 animate-pulse"
            ></div>
          ))}
        </div>
        <div className="flex gap-2 flex-1">
          {dashboardSecond.map((v, i) => (
            <div
              key={`second-array${i}`}
              className="h-full w-full rounded-lg  bg-gray-100 dark:bg-neutral-800 animate-pulse"
            >
              <Flex gap="small" vertical wrap>
                <Button type="primary">Primary Button</Button>
                <Button>Default Button</Button>
                <Button type="dashed">Dashed Button</Button>
                <Button type="text">Text Button</Button>
                <Button type="link">Link Button</Button>
              </Flex>
              <Space vertical>
                <Space wrap>
                  <Dropdown menu={{ items }} placement="bottomLeft" arrow={{ pointAtCenter: true }}>
                    <Button>bottomLeft</Button>
                  </Dropdown>
                  <Dropdown menu={{ items }} placement="bottom" arrow={{ pointAtCenter: true }}>
                    <Button>bottom</Button>
                  </Dropdown>
                  <Dropdown
                    menu={{ items }}
                    placement="bottomRight"
                    arrow={{ pointAtCenter: true }}
                  >
                    <Button>bottomRight</Button>
                  </Dropdown>
                </Space>
                <Space wrap>
                  <Dropdown menu={{ items }} placement="topLeft" arrow={{ pointAtCenter: true }}>
                    <Button>topLeft</Button>
                  </Dropdown>
                  <Dropdown menu={{ items }} placement="top" arrow={{ pointAtCenter: true }}>
                    <Button>top</Button>
                  </Dropdown>
                  <Dropdown menu={{ items }} placement="topRight" arrow={{ pointAtCenter: true }}>
                    <Button>topRight</Button>
                  </Dropdown>
                </Space>
              </Space>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
