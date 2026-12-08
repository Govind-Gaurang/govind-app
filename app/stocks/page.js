  const runStockStudy = useCallback(async (stockSym, qData, livePrice) => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setStudyLoading(true);
    setStudyText('');
    setStudyErr('');

    const context = qData ? JSON.stringify({
      symbol: qData.symbol,
      currentPrice: qData.regularMarketPrice || livePrice,
      previousClose: qData.previousClose,
      changePercent: qData.changePercent,
      recentCandles: (qData.candles || []).slice(-30)
    }) : `Symbol: ${stockSym}, Current Price: ₹${livePrice || 'N/A'}`;

    try {
      const res = await fetch('/api/ai-brain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'STOCKS',
          prompt: `Provide a detailed Chart Pattern, Support/Resistance levels, and Fundamental research report for Indian stock ${stockSym}.`,
          context
        }),
        signal: ctrl.signal
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        setStudyErr(data.error || `Request failed (${res.status})`);
      } else {
        setStudyText(data.reply || '');
      }
    } catch (e) {
      if (e.name !== 'AbortError') setStudyErr(e.message || 'Study unavailable.');
    } finally {
      if (abortRef.current === ctrl) setStudyLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!sel) {
      setQuoteData(null);
      setStudyText('');
      return;
    }
    let cancelled = false;
    const rawSym = String(sel.sym || sel.name || '').replace(/\.NS$|\.BO$/i, '').trim().toUpperCase();
    const livePrice = Number(sel.price || 0);
    (async () => {
      setChartLoading(true);
      setChartErr('');
      try {
        const res = await fetch(`/api/stock-quote?symbol=${encodeURIComponent(rawSym)}&range=${chartRange}&price=${livePrice}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Chart unavailable');
        if (!cancelled) {
          setQuoteData(data);
          runStockStudy(rawSym, data, livePrice);
        }
      } catch (e) {
        if (!cancelled) {
          setChartErr(e.message);
          runStockStudy(rawSym, null, livePrice);
        }
      } finally {
        if (!cancelled) setChartLoading(false);
      }
    })();
    return () => {
      cancelled = true;
      abortRef.current?.abort();
    };
  }, [sel, chartRange, runStockStudy]);
