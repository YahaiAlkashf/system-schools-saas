import { useEffect, useMemo, useState } from 'react';

export default function usePagination(items = [], perPage = 10) {
  const list = Array.isArray(items) ? items : [];
  const totalItems = list.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / perPage));
  const [page, setPageState] = useState(1);

  useEffect(() => {
    setPageState((prev) => {
      if (prev > totalPages) return totalPages;
      if (prev < 1) return 1;
      return prev;
    });
  }, [totalPages]);

  const setPage = (nextPage) => {
    const resolved = typeof nextPage === 'function' ? nextPage(page) : nextPage;
    setPageState(Math.min(Math.max(1, resolved), totalPages));
  };

  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (safePage - 1) * perPage;
  const endIndex = Math.min(startIndex + perPage, totalItems);

  const paginatedItems = useMemo(
    () => list.slice(startIndex, startIndex + perPage),
    [list, startIndex, perPage]
  );

  return {
    page: safePage,
    setPage,
    perPage,
    totalItems,
    totalPages,
    startIndex,
    endIndex,
    paginatedItems,
  };
}
