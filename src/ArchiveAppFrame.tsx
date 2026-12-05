/** Studio gate + ArchiveShell mount — peeled from App. */
import {
  ArchiveShell,
  type ArchiveShellProps,
} from "./ArchiveShell";
import { StudioDesktopGate } from "./StudioDesktopGate";

type Props = ArchiveShellProps & {
  studioDesktopBlocked: boolean;
};

export function ArchiveAppFrame({
  studioDesktopBlocked,
  ...shell
}: Props) {
  if (shell.studioFace && studioDesktopBlocked) {
    return <StudioDesktopGate />;
  }
  return <ArchiveShell {...shell} />;
}
