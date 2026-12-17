/*
Cinny Project
Copyright 2021-present Ajay Bura
SPDX-License-Identifier: AGPL-3.0-only
https://cinny.in

Please see LICENSE file in root of repository for full details.
*/

import React, { useEffect, useCallback, FormEventHandler } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog, Text, Box, Button, config, Input, color, Spinner } from 'folds';
import { printMatrixError } from 'neurone/lib/matrix-request';
import { StageComponentProps } from './types';
import { AsyncState, AsyncStatus } from '../../hooks/useAsyncCallback';
import { RequestEmailTokenCallback, RequestEmailTokenResult } from '../../hooks/types';
import { AuthType } from '../../utils/matrix-uia';

function EmailErrorDialog({
  title,
  message,
  defaultEmail,
  onRetry,
  onCancel,
}: {
  title: string;
  message: string;
  defaultEmail?: string;
  onRetry: (email: string) => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation();

  const handleFormSubmit: FormEventHandler<HTMLFormElement> = (evt) => {
    evt.preventDefault();
    const { retryEmailInput } = evt.target as HTMLFormElement & {
      retryEmailInput: HTMLInputElement;
    };
    const inputValue = retryEmailInput.value;
    onRetry(inputValue);
  };

  return (
    <Dialog>
      <Box
        as="form"
        onSubmit={handleFormSubmit}
        style={{ padding: config.space.S400 }}
        direction="Column"
        gap="400"
      >
        <Box direction="Column" gap="100">
          <Text size="H4">{title}</Text>
          <Text>{message}</Text>
          <Text as="label" size="L400" style={{ paddingTop: config.space.S400 }}>
            {t('UiaStages.EmailStage.email')}
          </Text>
          <Input
            name="retryEmailInput"
            variant="Background"
            size="500"
            outlined
            defaultValue={defaultEmail}
            required
          />
        </Box>
        <Button variant="Primary" type="submit">
          <Text as="span" size="B400">
            {t('UiaStages.EmailStage.sendVerificationEmail')}
          </Text>
        </Button>
        <Button variant="Critical" fill="None" outlined type="button" onClick={onCancel}>
          <Text as="span" size="B400">
            {t('Common.cancel')}
          </Text>
        </Button>
      </Box>
    </Dialog>
  );
}

export function EmailStageDialog({
  email,
  clientSecret,
  stageData,
  emailTokenState,
  requestEmailToken,
  submitAuthDict,
  onCancel,
}: StageComponentProps & {
  email?: string;
  clientSecret: string;
  emailTokenState: AsyncState<RequestEmailTokenResult, Error>;
  requestEmailToken: RequestEmailTokenCallback;
}) {
  const { t } = useTranslation();
  const { errorCode, error, session } = stageData;
  const [matrixError, result] =
    emailTokenState.status === AsyncStatus.Success ? emailTokenState.data : [];
  const requestError =
    emailTokenState.status === AsyncStatus.Error ? emailTokenState.error : undefined;

  const handleSubmit = useCallback(
    (sessionId: string) => {
      const threepIDCreds = {
        sid: sessionId,
        client_secret: clientSecret,
      };
      submitAuthDict({
        type: AuthType.Email,
        threepid_creds: threepIDCreds,
        threepidCreds: threepIDCreds,
        session,
      });
    },
    [submitAuthDict, session, clientSecret]
  );

  const handleEmailSubmit = useCallback(
    (userEmail: string) => {
      requestEmailToken(userEmail, clientSecret);
    },
    [clientSecret, requestEmailToken]
  );

  useEffect(() => {
    if (email && !errorCode && emailTokenState.status === AsyncStatus.Idle) {
      requestEmailToken(email, clientSecret);
    }
  }, [email, errorCode, clientSecret, emailTokenState, requestEmailToken]);

  if (emailTokenState.status === AsyncStatus.Loading) {
    return (
      <Box direction="Column" alignItems="Center" gap="400">
        <Spinner variant="Secondary" size="600" />
        <Text style={{ color: color.Secondary.Main }}>
          {t('UiaStages.EmailStage.sendingEmail')}
        </Text>
      </Box>
    );
  }

  if (requestError) {
    return (
      <EmailErrorDialog
        title={requestError.name ?? t('UiaStages.EmailStage.verifyEmail')}
        message={requestError.message ?? t('UiaStages.EmailStage.sendFailed')}
        onRetry={handleEmailSubmit}
        onCancel={onCancel}
      />
    );
  }

  if (matrixError) {
    return (
      <EmailErrorDialog
        title={matrixError?.data.errcode ?? t('UiaStages.EmailStage.verifyEmail')}
        message={
          matrixError ? printMatrixError(matrixError) : t('UiaStages.EmailStage.sendFailed')
        }
        onRetry={handleEmailSubmit}
        onCancel={onCancel}
      />
    );
  }

  if (result) {
    return (
      <Dialog>
        <Box style={{ padding: config.space.S400 }} direction="Column" gap="400">
          <Box direction="Column" gap="100">
            <Text size="H4">{t('UiaStages.EmailStage.requestSentTitle')}</Text>
            <Text>{t('UiaStages.EmailStage.checkEmail', { email: result.email })}</Text>

            {errorCode && (
              <Text style={{ color: color.Critical.Main }}>{`${errorCode}: ${error}`}</Text>
            )}
          </Box>
          <Button variant="Primary" onClick={() => handleSubmit(result.result.sid)}>
            <Text as="span" size="B400">
              {t('UiaStages.EmailStage.continue')}
            </Text>
          </Button>
        </Box>
      </Dialog>
    );
  }

  if (!email) {
    return (
      <EmailErrorDialog
        title={t('UiaStages.EmailStage.provideEmailTitle')}
        message={t('UiaStages.EmailStage.provideEmailMessage')}
        onRetry={handleEmailSubmit}
        onCancel={onCancel}
      />
    );
  }

  return null;
}
