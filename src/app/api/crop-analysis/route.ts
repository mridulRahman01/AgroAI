import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Verify authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      cropType,
      imageUrl,
      diseaseName,
      diseaseNameBn,
      severity,
      severityPercent,
      confidence,
      recommendation,
      chemicalTreatment,
      organicTreatment,
      pesticide,
      preventionTips,
      analysisId,
      region,
    } = body;

    // Validate required fields
    if (!cropType || !diseaseName) {
      return NextResponse.json(
        { error: 'cropType and diseaseName are required' },
        { status: 400 }
      );
    }

    // Insert analysis record
    const { data, error } = await supabase
      .from('crop_analysis_records')
      .insert({
        user_id: user.id,
        crop_type: cropType,
        image_url: imageUrl || '',
        disease_name: diseaseName,
        disease_name_bn: diseaseNameBn || '',
        severity: severity || 'low',
        severity_percent: severityPercent || 0,
        confidence: confidence || 0,
        recommendation: recommendation || '',
        chemical_treatment: chemicalTreatment || '',
        organic_treatment: organicTreatment || '',
        pesticide: pesticide || '',
        prevention_tips: preventionTips || [],
        analysis_id: analysisId || '',
        status: 'completed',
        region: region || '',
      })
      .select()
      .single();

    if (error) {
      console.error('DB insert error:', error.message);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ record: data }, { status: 201 });
  } catch (error: any) {
    console.error('Save analysis error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to save analysis' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    const { data, error, count } = await supabase
      .from('crop_analysis_records')
      .select('*', { count: 'exact' })
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ records: data, total: count });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to fetch records' },
      { status: 500 }
    );
  }
}
