import type { ChangeEvent, ReactElement } from 'react';

interface ArtistSearchProps {
  artistName: string;
  optionCount: number;
  onArtistNameChange: (artistName: string) => void;
}

export function ArtistSearch({ artistName, optionCount, onArtistNameChange }: ArtistSearchProps): ReactElement {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onArtistNameChange(event.target.value);
  }

  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>艺人查询</h2>
        <span>大麦</span>
      </div>
      <label className="search-field" htmlFor="artist-search">
        想看的明星
        <input
          id="artist-search"
          value={artistName}
          onChange={handleChange}
          placeholder="例如：蔡依林"
        />
      </label>
      <p className="search-hint">已按时间整理 {optionCount} 个可选票档。</p>
    </section>
  );
}
