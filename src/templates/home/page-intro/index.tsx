import S from './styles.module.scss';
import { C } from './constants';

export const PageIntro = () => (
  <div className={S['page-intro']}>
    <h1 className={S['page-heading']}>
      {C.headingLead}{' '}
      <span className={S['heading-ending']}>
        {C.headingConnector} <span className={S['heading-highlight']}>{C.headingAccent}</span>
      </span>
    </h1>

    <span className={S['intro-copy']}>{C.introCopy}</span>
  </div>
);
