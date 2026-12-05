import { CircleAlert, Clock, Download, Play } from 'lucide-preact';
import { mediaUrl } from '../../api/client';
import type { Media, Message } from '../../api/types';
import { fileColor, fileExtension, formatSize, kindLabel } from '../../lib/format';
import { useStore } from '../../state/store';
import { ProgressRing } from '../../ui/ProgressRing';
import { RetryButton, inlineStatus, progressFraction } from './MediaStatus';
import { displayKind, mainMedia, readyThumb } from './util';
import './media.scss';

/** File row with playback for archived video documents. */
export function Document({ msg, media, onOpen }: { msg: Message; media?: Media; onOpen?: () => void }) {
  const store = useStore();
  const main = media ?? mainMedia(msg);
  if (!main) return null;
  const progress = store.progress.value.get(main.id);
  const ext = fileExtension(main.file_name, main.mime);
  const thumb = readyThumb(msg);
  const done = main.state === 'done';
  const play = done && msg.kind === 'document' && displayKind(msg) === 'video' ? onOpen : undefined;
  const name = main.file_name || kindLabel(msg.kind);
  const iconClass = `File-icon${thumb ? ' with-thumb' : ''}`;
  const iconStyle = { '--file-color': fileColor(ext) };
  const status = inlineStatus(main, progress);
  const tile = (
    <>
      {thumb ? <img src={mediaUrl(thumb.id)} alt="" /> : <span class="File-ext">{ext}</span>}
      <span class="File-overlay">
        {main.state === 'pending' && progress && <ProgressRing value={progressFraction(progress)} size={36} />}
        {main.state === 'pending' && !progress && <Clock size={24} />}
        {(main.state === 'failed' || main.state === 'too_large') && <CircleAlert size={24} />}
        {play ? <Play size={23} fill="currentColor" /> : done && <Download size={24} class="File-download" />}
      </span>
    </>
  );
  return (
    <div class="File">
      {play ? (
        <button type="button" class={iconClass} style={iconStyle} aria-label={`播放 ${name}`} onClick={play}>
          {tile}
        </button>
      ) : done ? (
        <a
          class={iconClass}
          style={iconStyle}
          href={mediaUrl(main.id, true)}
          download={main.file_name || undefined}
          aria-label={`下载 ${name}`}
        >
          {tile}
        </a>
      ) : (
        <div class={`${iconClass} not-ready`} style={iconStyle}>
          {tile}
        </div>
      )}
      <div class="File-info">
        <div class="File-title" title={main.file_name}>
          {name}
        </div>
        <div class="File-subtitle">
          {status ? (
            <>
              <span class={main.state === 'pending' ? '' : 'File-error'}>{status}</span>
              {main.size > 0 && !progress && <span> · {formatSize(main.size)}</span>}
              {main.state === 'failed' && <RetryButton msg={msg} media={main} />}
            </>
          ) : (
            formatSize(main.size)
          )}
        </div>
      </div>
    </div>
  );
}
