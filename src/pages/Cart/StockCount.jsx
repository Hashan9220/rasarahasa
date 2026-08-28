// components/StockCount.jsx
import { useStockCount } from '../../../utils/useStockCount';
import { useTranslation } from 'react-i18next';

export default function StockCount({ itemId }) {
  const { t } = useTranslation();
  const { count, loading, error } = useStockCount(itemId);

  if (loading) return <span>loading stock count...</span>;
  if (error) return <span>Erro loading stock</span>;
  return (
    <>
      {!count && count === 0 ? <span> {t("outOfStock")} </span> : <span>{count ?? 0} {t("inStock")}</span>}
    </>
  )
}
