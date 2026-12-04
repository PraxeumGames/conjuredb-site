import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';

export const FOUNDER_LINKEDIN = 'https://www.linkedin.com/in/mstislav-pavlov/';

export default function LinkedInContact({className = 'button button--primary button--lg'}: {className?: string}): ReactNode {
  return (
    <Link className={className} href={FOUNDER_LINKEDIN}>
      Connect on LinkedIn
    </Link>
  );
}
