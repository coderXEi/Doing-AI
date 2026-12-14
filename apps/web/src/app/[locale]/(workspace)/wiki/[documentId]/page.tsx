'use client';

import { LoadingOutlined } from '@ant-design/icons';
import { Spin } from 'antd';
import { useParams } from 'next/navigation';

// 访问流程四阶段：checking -> password/reverify -> granted / denied / network_error
import { AccessDenied } from '@/app/(workspace)/wiki/_components/access-denied';
import { AccessUnavailable } from '@/app/(workspace)/wiki/_components/access-unavailable';
import { PasswordGate } from '@/app/(workspace)/wiki/_components/password-gate';
import { useDocumentAccess } from '@/app/(workspace)/wiki/hooks/use-document-access';
import { DocumentContent } from './document-content';

const Page = () => {
  const params = useParams();
  const rawDocumentId = params?.documentId;
  const documentId = Array.isArray(rawDocumentId) ? rawDocumentId[0] : rawDocumentId;

  const {
    phase,
    response,
    meta,
    isVerifying,
    isChecking,
    lockedRemaining,
    verifyError,
    verifyPassword,
    retryAccess,
  } = useDocumentAccess({
    documentId: documentId ?? '',
  });

  if (!documentId) {
    return <AccessDenied message="文档不存在" />;
  }

  if (phase === 'checking') {
    return (
      <Spin
        spinning
        indicator={<LoadingOutlined spin />}
        size="large"
        className="min-h-screen flex items-center justify-center"
      />
    );
  }

  // 传输层失败（断网 / 超时）：不代表被拒绝，允许原地重试
  if (phase === 'network_error') {
    return <AccessUnavailable onRetry={retryAccess} isRetrying={isChecking} />;
  }

  if (phase === 'password_required' || phase === 'reverify_required') {
    return (
      <PasswordGate
        documentTitle={meta?.documentTitle}
        documentIcon={meta?.documentIcon}
        passwordHint={meta?.passwordHint}
        isVerifying={isVerifying}
        lockedRemaining={lockedRemaining}
        reverifyMessage={
          phase === 'reverify_required'
            ? response?.message || '检测到设备环境变化，请重新验证后继续访问。'
            : undefined
        }
        errorMessage={verifyError ?? undefined}
        onSubmit={verifyPassword}
      />
    );
  }

  if (phase === 'denied') {
    return <AccessDenied code={response?.code} message={response?.message} />;
  }

  return <DocumentContent documentId={documentId} />;
};

export default Page;
