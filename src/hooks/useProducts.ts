import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { MenuItem } from '@/data/menu';
import { parseOptionsConfig } from '@/lib/productOptions';
import macarraoImage from '@/assets/macarrao-na-chapa.png.asset.json';

export const useProducts = () => {
  const [products, setProducts] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('active', true)
        .in('available_on', ['site', 'both'])
        .order('sort_order');

      if (!error && data) {
        setProducts(
          data.map((p) => ({
            id: p.id,
            name: p.name,
            description: p.description || undefined,
            price: Number(p.price),
            category: p.category,
            subcategory: p.subcategory || undefined,
            maxFlavors: p.max_flavors || undefined,
            imageUrl: p.image_url || (p.id === 'b4ba34ab-b916-4254-8ce5-21db661766a1' ? macarraoImage.url : undefined),
            isTopWeek: p.is_top_week || false,
            optionsConfig: parseOptionsConfig(p.options_config),
          }))
        );
      }
      setLoading(false);
    };

    fetchProducts();
  }, []);

  return { products, loading };
};
