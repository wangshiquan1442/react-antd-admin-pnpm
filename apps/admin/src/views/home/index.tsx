// eslint-disable-next-line import/no-extraneous-dependencies
import { MacBook } from '@gbeata/three';
import { Button, Col, Divider, Row, Typography } from 'antd';
import { useTranslation } from 'react-i18next';
import { AnimatePanel, Forklift } from 'ui';

import SvgIcon from '@/components/SvgIcon';
import UserCard from '@/components/UserCard';

import { AnalyzeCard } from './components/AnalyzeCard';
import JuejinTable from './components/juejinTable';
import SlickBox from './components/SlickBox';
import useStyles from './index.style';

import type { FC } from 'react';

const { Title, Text } = Typography;
const HomePage: FC = () => {
  const { styles } = useStyles();
  const { t } = useTranslation();
  return (
    <div className={styles['home-container']}>
      <Forklift />
    </div>
  );
};

export default HomePage;
