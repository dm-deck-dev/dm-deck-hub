'use client';

import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  List,
  Loader2,
  Minus,
  Play,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';

export interface MobileDeckCard {
  id: string;
  name: string;
  cost: number | null;
  image_url: string | null;
  civilization?: string[];
  card_type?: string;
}

interface MobileDeckBuilderProps<T extends MobileDeckCard> {
  deckName: string;
  setDeckName: (v: string) => void;
  mainDeckCount: number;
  hyperspatialCount: number;
  grCount: number;
  specialZoneCount: number;
  totalDeckCardCount: number;
  baseDeckLimit: number;
  maxDeckLimit: number;
  maxHyperspatialLimit: number;
  maxGrLimit: number;
  startSimulator: () => void;
  openThumbnailPickerBeforeSave: () => void;
  deckSaving: boolean;
  selectedDeckZoneFilter: 'main' | 'hyperspatial' | 'gr' | 'special';
  setSelectedDeckZoneFilter: (z: 'main' | 'hyperspatial' | 'gr' | 'special') => void;
  setCurrentPage: (p: number) => void;
  deckViewMode: 'tiles' | 'list';
  setDeckViewMode: (m: 'tiles' | 'list') => void;
  clearDeck: () => void;
  deckMessage: { text: string; type: 'success' | 'error' } | null;
  flattenedDeckCards: T[];
  deckCardsByZone: {
    main: T[];
    hyperspatial: T[];
    gr: T[];
    special: T[];
  };
  deckCards: Record<string, number>;
  cards: T[];
  getCardDeckZone: (card: T) => 'main' | 'hyperspatial' | 'gr' | 'special';
  deckCardNameCounts: Record<string, number>;
  normalizeDeckCardName: (name: string) => string;
  addCardToDeck: (card: T) => void;
  removeCardFromDeck: (cardId: string) => void;
  setActiveCard: (card: T) => void;
  searchName: string;
  setSearchName: (v: string) => void;
  searchRace: string;
  setSearchRace: (v: string) => void;
  selectedCivilization: string;
  setSelectedCivilization: (v: string) => void;
  selectedCardType: string;
  setSelectedCardType: (v: string) => void;
  availableCardTypes: string[];
  selectedSet: string;
  setSelectedSet: (v: string) => void;
  availableSetNames: string[];
  isFilterActive: boolean;
  resetFilters: () => void;
  filteredCardsCount: number;
  loading: boolean;
  paginatedCards: T[];
  currentPage: number;
  totalPages: number;
  handlePageChange: (p: number) => void;
}

export function MobileDeckBuilder<T extends MobileDeckCard>({
  deckName,
  setDeckName,
  mainDeckCount,
  hyperspatialCount,
  grCount,
  specialZoneCount,
  totalDeckCardCount,
  baseDeckLimit,
  maxDeckLimit,
  maxHyperspatialLimit,
  maxGrLimit,
  startSimulator,
  openThumbnailPickerBeforeSave,
  deckSaving,
  selectedDeckZoneFilter,
  setSelectedDeckZoneFilter,
  setCurrentPage,
  deckViewMode,
  setDeckViewMode,
  clearDeck,
  deckMessage,
  flattenedDeckCards,
  deckCardsByZone,
  deckCards,
  cards,
  getCardDeckZone,
  deckCardNameCounts,
  normalizeDeckCardName,
  addCardToDeck,
  removeCardFromDeck,
  setActiveCard,
  searchName,
  setSearchName,
  searchRace,
  setSearchRace,
  selectedCivilization,
  setSelectedCivilization,
  selectedCardType,
  setSelectedCardType,
  availableCardTypes,
  selectedSet,
  setSelectedSet,
  availableSetNames,
  isFilterActive,
  resetFilters,
  filteredCardsCount,
  loading,
  paginatedCards,
  currentPage,
  totalPages,
  handlePageChange,
}: MobileDeckBuilderProps<T>) {
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  return (
    <div className="lg:hidden h-[calc(100dvh-3.75rem)] overflow-hidden flex flex-col bg-slate-50 px-2.5 pt-2 pb-2 gap-2">
      {/* 上部：作成中のデッキ（常に固定表示） */}
      <div className="flex-1 min-h-0 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-2.5 flex flex-col gap-1.5 overflow-hidden">
        {/* 1行目：デッキ名・枚数・試運転・保存 */}
        <div className="flex items-center gap-1.5 shrink-0">
          <input
            type="text"
            value={deckName}
            onChange={(e) => setDeckName(e.target.value)}
            placeholder="デッキ名を入力"
            className="font-black text-sm text-slate-800 bg-slate-50 px-2 py-1 rounded-lg border border-slate-200 focus:border-blue-500 focus:bg-white focus:outline-none flex-1 min-w-0"
          />
          <span
            className={`px-2 py-1 rounded-lg text-[11px] font-black shrink-0 ${
              mainDeckCount >= baseDeckLimit ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-50 text-blue-700'
            }`}
          >
            {mainDeckCount}/{maxDeckLimit}枚
          </span>
          <button
            type="button"
            onClick={startSimulator}
            title="一人回し"
            className="px-2 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-black flex items-center gap-0.5 shrink-0 cursor-pointer"
          >
            <Play className="h-3 w-3 fill-white" />
            試運転
          </button>
          <button
            type="button"
            onClick={openThumbnailPickerBeforeSave}
            disabled={deckSaving || totalDeckCardCount === 0}
            className={`px-2.5 py-1 rounded-lg text-white text-[11px] font-black flex items-center gap-1 shrink-0 disabled:bg-slate-200 disabled:text-slate-400 cursor-pointer ${
              mainDeckCount >= baseDeckLimit ? 'bg-emerald-600' : 'bg-blue-600'
            }`}
          >
            {deckSaving ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
            保存
          </button>
        </div>

        {/* 2行目：ゾーン切替タブ ＋ 表示切替 ＋ クリア */}
        <div className="flex items-center gap-1 shrink-0">
          <div className="grid grid-cols-4 gap-1 flex-1">
            <button
              type="button"
              onClick={() => {
                setSelectedDeckZoneFilter('main');
                setCurrentPage(1);
              }}
              className={`py-1 px-1 rounded-lg text-[10px] font-black text-center transition cursor-pointer ${
                selectedDeckZoneFilter === 'main' ? 'bg-blue-600 text-white shadow-2xs' : 'bg-slate-100 text-slate-600'
              }`}
            >
              メイン {mainDeckCount}
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedDeckZoneFilter('hyperspatial');
                setCurrentPage(1);
              }}
              className={`py-1 px-1 rounded-lg text-[10px] font-black text-center transition cursor-pointer ${
                selectedDeckZoneFilter === 'hyperspatial' ? 'bg-indigo-600 text-white shadow-2xs' : 'bg-slate-100 text-slate-600'
              }`}
            >
              超次元 {hyperspatialCount}
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedDeckZoneFilter('gr');
                setCurrentPage(1);
              }}
              className={`py-1 px-1 rounded-lg text-[10px] font-black text-center transition cursor-pointer ${
                selectedDeckZoneFilter === 'gr' ? 'bg-amber-600 text-white shadow-2xs' : 'bg-slate-100 text-slate-600'
              }`}
            >
              GR {grCount}
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedDeckZoneFilter('special');
                setCurrentPage(1);
              }}
              className={`py-1 px-1 rounded-lg text-[10px] font-black text-center transition cursor-pointer ${
                selectedDeckZoneFilter === 'special' ? 'bg-rose-600 text-white shadow-2xs' : 'bg-slate-100 text-slate-600'
              }`}
            >
              禁断 {specialZoneCount}
            </button>
          </div>
          <button
            type="button"
            onClick={() => setDeckViewMode(deckViewMode === 'tiles' ? 'list' : 'tiles')}
            className="p-1.5 rounded-lg bg-slate-100 text-slate-600 shrink-0 cursor-pointer"
            aria-label="表示切替"
          >
            {deckViewMode === 'tiles' ? <List className="h-3.5 w-3.5" /> : <LayoutGrid className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={clearDeck}
            className="p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:text-red-500 shrink-0 cursor-pointer"
            aria-label="デッキクリア"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>

        {deckMessage && (
          <div
            className={`px-2 py-1 rounded-lg text-[10px] font-bold shrink-0 ${
              deckMessage.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
            }`}
          >
            {deckMessage.text}
          </div>
        )}

        {/* 3行目：作成中デッキ内のカード一覧（この領域のみ縦スクロール） */}
        <div className="flex-1 min-h-0 overflow-y-auto pr-0.5">
          {deckViewMode === 'tiles' ? (
            selectedDeckZoneFilter === 'main' ? (
              <div className="grid grid-cols-5 gap-1.5">
                {flattenedDeckCards.map((card, idx) => (
                  <div
                    key={`m-main-${card.id}-${idx}`}
                    onClick={() => setActiveCard(card)}
                    className="relative aspect-[3/4] rounded-lg overflow-hidden border border-slate-200 bg-slate-100 active:scale-95 transition cursor-pointer"
                  >
                    {card.image_url ? (
                      <img src={card.image_url} alt={card.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-[8px] text-slate-400 flex items-center justify-center h-full p-0.5 text-center">
                        {card.name}
                      </div>
                    )}
                    <span className="absolute top-0.5 left-0.5 px-1 rounded bg-black/80 text-white font-extrabold text-[8px] leading-tight">
                      {card.cost ?? '-'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeCardFromDeck(card.id);
                      }}
                      aria-label={`${card.name}を1枚減らす`}
                      className="absolute bottom-0.5 right-0.5 h-5 w-5 rounded-full bg-rose-600/95 active:bg-rose-700 text-white flex items-center justify-center shadow cursor-pointer"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {flattenedDeckCards.length === 0 && (
                  <div className="col-span-5 py-8 text-center text-xs text-slate-400 font-medium">
                    下の横スライド一覧から「＋」を押して追加してください
                  </div>
                )}
              </div>
            ) : selectedDeckZoneFilter === 'hyperspatial' ? (
              <div className="grid grid-cols-4 gap-1.5">
                {deckCardsByZone.hyperspatial.map((card, idx) => (
                  <div
                    key={`m-hs-${card.id}-${idx}`}
                    onClick={() => setActiveCard(card)}
                    className="relative aspect-[3/4] rounded-lg overflow-hidden border border-indigo-300 bg-slate-100 active:scale-95 transition cursor-pointer"
                  >
                    {card.image_url && <img src={card.image_url} alt={card.name} className="w-full h-full object-cover" />}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeCardFromDeck(card.id);
                      }}
                      aria-label={`${card.name}を1枚減らす`}
                      className="absolute bottom-0.5 right-0.5 h-5 w-5 rounded-full bg-rose-600/95 active:bg-rose-700 text-white flex items-center justify-center shadow cursor-pointer"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {deckCardsByZone.hyperspatial.length === 0 && (
                  <div className="col-span-4 py-8 text-center text-xs text-indigo-400 font-medium">
                    超次元カード（最大8枚）を下から追加してください
                  </div>
                )}
              </div>
            ) : selectedDeckZoneFilter === 'gr' ? (
              <div className="grid grid-cols-5 gap-1.5">
                {deckCardsByZone.gr.map((card, idx) => (
                  <div
                    key={`m-gr-${card.id}-${idx}`}
                    onClick={() => setActiveCard(card)}
                    className="relative aspect-[3/4] rounded-lg overflow-hidden border border-amber-300 bg-slate-100 active:scale-95 transition cursor-pointer"
                  >
                    {card.image_url && <img src={card.image_url} alt={card.name} className="w-full h-full object-cover" />}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeCardFromDeck(card.id);
                      }}
                      aria-label={`${card.name}を1枚減らす`}
                      className="absolute bottom-0.5 right-0.5 h-5 w-5 rounded-full bg-rose-600/95 active:bg-rose-700 text-white flex items-center justify-center shadow cursor-pointer"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {deckCardsByZone.gr.length === 0 && (
                  <div className="col-span-5 py-8 text-center text-xs text-amber-500 font-medium">
                    GRクリーチャー（最大12枚・同名2枚）を下から追加してください
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-5 gap-1.5">
                {deckCardsByZone.special.map((card, idx) => (
                  <div
                    key={`m-sp-${card.id}-${idx}`}
                    onClick={() => setActiveCard(card)}
                    className="relative aspect-[3/4] rounded-lg overflow-hidden border border-rose-300 bg-slate-100 active:scale-95 transition cursor-pointer"
                  >
                    {card.image_url && <img src={card.image_url} alt={card.name} className="w-full h-full object-cover" />}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeCardFromDeck(card.id);
                      }}
                      aria-label={`${card.name}を1枚減らす`}
                      className="absolute bottom-0.5 right-0.5 h-5 w-5 rounded-full bg-rose-600/95 active:bg-rose-700 text-white flex items-center justify-center shadow cursor-pointer"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {deckCardsByZone.special.length === 0 && (
                  <div className="col-span-5 py-8 text-center text-xs text-rose-400 font-medium">
                    禁断・ドルマゲドン・零龍を下から追加してください
                  </div>
                )}
              </div>
            )
          ) : (
            <div className="space-y-1">
              {Object.entries(deckCards)
                .filter(([cardId]) => {
                  const found = cards.find((c) => c.id === cardId);
                  return found && getCardDeckZone(found) === selectedDeckZoneFilter;
                })
                .map(([cardId, count]) => {
                  const card = cards.find((c) => c.id === cardId);
                  if (!card) return null;
                  const nameCount = deckCardNameCounts[normalizeDeckCardName(card.name)] || 0;
                  const disablePlus =
                    selectedDeckZoneFilter === 'hyperspatial'
                      ? nameCount >= 4 || hyperspatialCount >= maxHyperspatialLimit
                      : selectedDeckZoneFilter === 'gr'
                      ? nameCount >= 2 || grCount >= maxGrLimit
                      : selectedDeckZoneFilter === 'special'
                      ? nameCount >= 1
                      : nameCount >= 4 || mainDeckCount >= maxDeckLimit;

                  return (
                    <div key={`m-list-${cardId}`} className="flex items-center justify-between p-1.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                      <div onClick={() => setActiveCard(card)} className="flex items-center gap-2 overflow-hidden flex-1 cursor-pointer">
                        <div className="h-8 w-6 rounded overflow-hidden bg-slate-200 shrink-0">
                          {card.image_url && <img src={card.image_url} alt="" className="w-full h-full object-cover" />}
                        </div>
                        <span className="font-bold text-slate-800 truncate text-[11px]">{card.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setActiveCard(card)}
                          className="h-6 w-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-4 text-center font-black text-slate-800 text-xs">{count}</span>
                        <button
                          type="button"
                          onClick={() => addCardToDeck(card)}
                          disabled={disablePlus}
                          className="h-6 w-6 rounded-lg bg-blue-600 text-white flex items-center justify-center disabled:bg-slate-200"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>

      {/* 中央：キーワード検索＆絞り込み開閉バー */}
      <div className="shrink-0 bg-white px-2.5 py-1.5 rounded-xl border border-slate-200/90 shadow-2xs flex items-center gap-1.5">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="カード名で検索..."
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            className="w-full pl-8 pr-7 py-1 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
          {searchName && (
            <button
              type="button"
              onClick={() => setSearchName('')}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setIsFilterOpen((prev) => !prev)}
          className={`px-2.5 py-1 rounded-lg text-xs font-bold border flex items-center gap-1 shrink-0 cursor-pointer ${
            isFilterActive ? 'bg-blue-50 border-blue-300 text-blue-700' : 'bg-slate-50 border-slate-200 text-slate-700'
          }`}
        >
          絞り込み
          {isFilterOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
        <span className="text-[11px] font-extrabold text-slate-500 shrink-0">{filteredCardsCount}件</span>
      </div>

      {/* 絞り込み展開パネル */}
      {isFilterOpen && (
        <div className="shrink-0 bg-white p-2.5 rounded-xl border border-slate-200 shadow-md grid grid-cols-2 gap-1.5 text-xs">
          <input
            type="text"
            placeholder="種族..."
            value={searchRace}
            onChange={(e) => setSearchRace(e.target.value)}
            className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs"
          />
          <select
            value={selectedCivilization}
            onChange={(e) => setSelectedCivilization(e.target.value)}
            className="border border-slate-200 rounded-lg px-2 py-1.5 text-xs bg-white"
          >
            <option value="all">文明: 全て</option>
            <option value="光">光</option>
            <option value="水">水</option>
            <option value="闇">闇</option>
            <option value="火">火</option>
            <option value="自然">自然</option>
            <option value="ゼロ">ゼロ / 無色</option>
            <option value="多色">多色（レインボー）</option>
          </select>
          <select
            value={selectedCardType}
            onChange={(e) => setSelectedCardType(e.target.value)}
            className="border border-slate-200 rounded-lg px-2 py-1.5 text-xs bg-white"
          >
            <option value="all">タイプ: 全て</option>
            {availableCardTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <select
            value={selectedSet}
            onChange={(e) => setSelectedSet(e.target.value)}
            className="border border-slate-200 rounded-lg px-2 py-1.5 text-xs bg-white"
          >
            <option value="all">収録弾: 全て</option>
            {availableSetNames.map((setItem) => (
              <option key={setItem} value={setItem}>
                {setItem}
              </option>
            ))}
          </select>
          {isFilterActive && (
            <button
              type="button"
              onClick={resetFilters}
              className="col-span-2 py-1 rounded-lg bg-rose-50 text-rose-600 font-bold text-xs flex items-center justify-center gap-1"
            >
              <RotateCcw className="h-3 w-3" />
              条件をすべてクリア
            </button>
          )}
        </div>
      )}

      {/* 下部：横スライドカード一覧 */}
      <div className="shrink-0 h-[168px] bg-white rounded-2xl border border-slate-200/90 shadow-sm p-2 flex flex-col justify-between">
        <div className="flex items-center justify-between px-1 text-[10px] font-bold text-slate-500 shrink-0">
          <span>← 横スライドでカード選択（タップで詳細 / ＋で追加）</span>
          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
                className="px-1.5 py-0.5 rounded bg-slate-100 disabled:opacity-40 text-slate-700 font-black"
              >
                ‹ 前
              </button>
              <span>
                {currentPage}/{totalPages}
              </span>
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
                className="px-1.5 py-0.5 rounded bg-slate-100 disabled:opacity-40 text-slate-700 font-black"
              >
                次 ›
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex-1 flex items-center justify-center text-xs text-slate-400 gap-1.5">
            <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
            読み込み中...
          </div>
        ) : paginatedCards.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-xs text-slate-400">該当するカードがありません</div>
        ) : (
          <div className="flex-1 flex items-center gap-2 overflow-x-auto overflow-y-hidden pt-1 pb-0.5 px-0.5 snap-x">
            {paginatedCards.map((card) => {
              const inDeck = deckCards[card.id] || 0;
              const disabledAdd =
                (deckCardNameCounts[normalizeDeckCardName(card.name)] || 0) >= 4 || totalDeckCardCount >= maxDeckLimit;

              return (
                <div
                  key={`m-carousel-${card.id}`}
                  onClick={() => setActiveCard(card)}
                  className="relative h-full aspect-[3/4] shrink-0 snap-start rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shadow-2xs cursor-pointer"
                >
                  {card.image_url ? (
                    <img src={card.image_url} alt={card.name} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center p-1 text-[9px] text-center text-slate-500 font-bold">
                      {card.name}
                    </div>
                  )}

                  {inDeck > 0 && (
                    <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded-md bg-emerald-600 text-white font-black text-[10px] shadow">
                      ×{inDeck}
                    </span>
                  )}

                  <button
                    type="button"
                    disabled={disabledAdd}
                    onClick={(e) => {
                      e.stopPropagation();
                      addCardToDeck(card);
                    }}
                    aria-label={`${card.name}をデッキに追加`}
                    className="absolute bottom-1 right-1 h-7 w-7 rounded-full bg-blue-600 active:bg-blue-700 disabled:bg-slate-400/80 text-white flex items-center justify-center shadow-md cursor-pointer"
                  >
                    <Plus className="h-4 w-4 stroke-[2.75]" />
                  </button>
                </div>
              );
            })}

            {currentPage < totalPages && (
              <button
                type="button"
                onClick={() => handlePageChange(currentPage + 1)}
                className="h-full px-3 shrink-0 rounded-xl border-2 border-dashed border-blue-300 bg-blue-50/60 text-blue-700 font-black text-xs flex flex-col items-center justify-center gap-1"
              >
                <span>次のページへ</span>
                <span>
                  ({currentPage + 1}/{totalPages}) ›
                </span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
