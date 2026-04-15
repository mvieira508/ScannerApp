import postgres from 'postgres';

const sql = postgres(process.env.DATABASE_URL, {
  ssl: 'require',
  max: 1,
  prepare: false,
});

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

export async function GET() {
  try {
    const runs = await sql`
      select id, started_at, completed_at, duration_ms, total_totes, large_totes, small_totes,
             scanned_count, unique_barcode_count, error_count, accuracy
      from scan_runs
      order by completed_at desc nulls last
      limit 10
    `;

    return json({ runs });
  } catch (error) {
    return json({ error: 'Failed to load runs.', details: error.message }, 500);
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    const {
      startedAt,
      completedAt,
      durationMs,
      totalTotes,
      largeTotes,
      smallTotes,
      scannedCount,
      uniqueBarcodeCount,
      errorCount,
      accuracy,
      totes = [],
      userAgent = null,
    } = body;

    if (!startedAt || !completedAt) {
      return json({ error: 'startedAt and completedAt are required.' }, 400);
    }

    const inserted = await sql.begin(async (tx) => {
      const [run] = await tx`
        insert into scan_runs (
          started_at,
          completed_at,
          duration_ms,
          total_totes,
          large_totes,
          small_totes,
          scanned_count,
          unique_barcode_count,
          error_count,
          accuracy,
          user_agent,
          raw_payload
        ) values (
          ${new Date(startedAt).toISOString()},
          ${new Date(completedAt).toISOString()},
          ${durationMs},
          ${totalTotes},
          ${largeTotes},
          ${smallTotes},
          ${scannedCount},
          ${uniqueBarcodeCount},
          ${errorCount},
          ${accuracy},
          ${userAgent},
          ${body}
        )
        returning id
      `;

      if (Array.isArray(totes) && totes.length > 0) {
        const toteRows = totes.map((tote) => ({
          run_id: run.id,
          tote_position_id: tote.id,
          tier: tote.tier,
          slot: tote.slot,
          size: tote.size,
          barcode: tote.code,
          scanned: tote.scanned ?? false,
        }));

        await tx`insert into scan_totes ${tx(toteRows)}`;
      }

      return run;
    });

    return json({ ok: true, runId: inserted.id }, 201);
  } catch (error) {
    return json({ error: 'Failed to save run.', details: error.message }, 500);
  }
}
