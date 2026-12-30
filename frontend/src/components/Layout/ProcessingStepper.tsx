/**
 * Samvid AI — Processing Status Stepper
 * Visual pipeline indicator showing Upload → Read → Analyze → Done.
 */
import React from 'react';
import { PROCESSING_STEPS, getCurrentStepIndex } from '../../utils';
import { Card, CheckIcon, XIcon } from '../ui';

interface ProcessingStepperProps {
  status: string;
  statusMessage: string;
}

const ProcessingStepper: React.FC<ProcessingStepperProps> = ({ status, statusMessage }) => {
  if (status === 'idle' || status === 'completed') return null;

  const currentStep = getCurrentStepIndex(status);
  const isFailed = status === 'failed';

  return (
    <Card
      padding="md"
      aria-live="polite"
      style={{
        marginBottom: '20px',
        backgroundColor: isFailed ? 'var(--status-danger-bg)' : 'var(--bg-surface)',
        borderColor: isFailed ? 'var(--status-danger-border)' : 'var(--border-default)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '4px',
          marginBottom: '14px',
        }}
      >
        {PROCESSING_STEPS.map((step, i) => {
          const isComplete = !isFailed && i < currentStep;
          const isActive = !isFailed && i === currentStep;

          return (
            <React.Fragment key={step.id}>
              <div style={{ textAlign: 'center', minWidth: '52px' }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    margin: '0 auto',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '13px',
                    fontWeight: 700,
                    backgroundColor:
                      isFailed && i === currentStep
                        ? '#FFFFFF'
                        : isComplete
                        ? 'var(--text-primary)'
                        : isActive
                        ? 'var(--accent-amber-soft)'
                        : 'var(--bg-subtle)',
                    color:
                      isFailed && i === currentStep
                        ? 'var(--status-danger)'
                        : isComplete
                        ? 'var(--text-on-dark)'
                        : 'var(--text-primary)',
                    border: `1.5px solid ${
                      isFailed && i === currentStep
                        ? 'var(--status-danger)'
                        : isComplete
                        ? 'var(--text-primary)'
                        : isActive
                        ? 'var(--accent-amber)'
                        : 'var(--border-default)'
                    }`,
                  }}
                >
                  {isFailed && i === currentStep ? (
                    <XIcon size={16} />
                  ) : isComplete ? (
                    <CheckIcon size={16} />
                  ) : isActive ? (
                    <span
                      className="samvid-spin"
                      aria-hidden="true"
                      style={{
                        width: '14px',
                        height: '14px',
                        borderRadius: '50%',
                        border: '2px solid var(--accent-amber-border)',
                        borderTopColor: 'var(--text-primary)',
                        display: 'inline-block',
                      }}
                    />
                  ) : (
                    i + 1
                  )}
                </div>
                <div
                  style={{
                    marginTop: '6px',
                    fontSize: '11.5px',
                    fontWeight: isComplete || isActive ? 700 : 600,
                    color: isComplete || isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {step.label}
                </div>
              </div>

              {i < PROCESSING_STEPS.length - 1 && (
                <div
                  aria-hidden="true"
                  style={{
                    flex: 1,
                    height: '2px',
                    backgroundColor: i < currentStep ? 'var(--text-primary)' : 'var(--border-default)',
                    marginBottom: '20px',
                    minWidth: '12px',
                  }}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

      <div
        style={{
          textAlign: 'center',
          fontSize: '13.5px',
          fontWeight: 600,
          color: isFailed ? 'var(--status-danger)' : 'var(--text-primary)',
        }}
      >
        {statusMessage}
      </div>
    </Card>
  );
};

export default ProcessingStepper;
