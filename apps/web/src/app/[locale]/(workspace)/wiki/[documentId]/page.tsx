'use client';

import { LoadingOutlined } from '@ant-design/icons';
import { Spin } from 'antd';
import { useParams } from 'next/navigation';

import { useDocumentAccess } from '@/app/(workspace)/wiki/hooks/use-document-access';
import { PasswordGate } from '@/app/(workspace)/wiki/_components/password-gate';
import { AccessDenied } from '@/app/(workspace)/wiki/_components/access-denied';

import { DocumentContent } from './document-content';

const Page = () => {
  const params: any = useParams();
  const documentId = params?.documentId as string;

  const { phase, meta, isVerifying, verifyPassword, response } = useDocumentAccess({
    documentId,
  });

  if (phase === 'checking') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spin indicator={<LoadingOutlined spin />} size="large" />
      </div>
    );
  }

  if (phase === 'password_required') {
    return (
      <PasswordGate
        documentTitle={meta?.documentTitle}
        documentIcon={meta?.documentIcon}
        passwordHint={meta?.passwordHint}
        isVerifying={isVerifying}
        onSubmit={verifyPassword}
      />
    );
  }

  if (phase === 'denied') {
    return <AccessDenied code={response?.code} message={response?.message} />;
  }

  if (!documentId) {
    return <AccessDenied message="文档不存在" />;
  }

  return <DocumentContent documentId={documentId} />;
};

export default Page;
