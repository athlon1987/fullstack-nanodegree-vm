'use client';

import { useT } from '@/lib/i18n/client';
import { Sheet, SheetContent } from '@/components/ui/dialog';
import { useOverlayDialog } from './overlay-store';
import { PreferencesControls } from './preferences-controls';

/** Display and accessibility settings: theme, text size, contrast and motion. */
export function PreferencesPanel() {
  const t = useT();
  const dialog = useOverlayDialog('preferences');
  return (
    <Sheet open={dialog.open} onOpenChange={dialog.onOpenChange}>
      <SheetContent title={t('preferences.title')} onCloseAutoFocus={dialog.onCloseAutoFocus}>
        <PreferencesControls />
      </SheetContent>
    </Sheet>
  );
}
