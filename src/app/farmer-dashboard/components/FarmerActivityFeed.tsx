'use client';
import { useEffect, useState } from 'react';
import { Leaf, CheckCircle, AlertTriangle, Clock } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { ActivityFeedSkeleton } from '@/components/ui/SkeletonLoader';

interface ActivityItem {
  icon: any;
  iconBg: string;
  iconColor: string;
  title: string;
  desc: string;
  time: string;
  unread: boolean;
}

const severityIconMap: Record<string, { icon: any; iconBg: string; iconColor: string; title: string }> = {
  critical: { icon: AlertTriangle, iconBg: 'bg-red-100', iconColor: 'text-red-600', title: 'সংকটজনক রোগ শনাক্ত' },
  high: { icon: AlertTriangle, iconBg: 'bg-orange-100', iconColor: 'text-orange-600', title: 'উচ্চ তীব্রতার রোগ' },
  medium: { icon: Leaf, iconBg: 'bg-amber-100', iconColor: 'text-amber-600', title: 'মাঝারি তীব্রতার রোগ' },
  low: { icon: CheckCircle, iconBg: 'bg-green-100', iconColor: 'text-green-600', title: 'নতুন বিশ্লেষণ সম্পন্ন' },
};

const cropNameBn: Record<string, string> = {
  rice: 'ধান', potato: 'আলু', tomato: 'টমেটো', wheat: 'গম', onion: 'পেঁয়াজ', chili: 'মরিচ',
};

export default function FarmerActivityFeed() {
  const { user } = useAuth();
  const supabase = createClient();
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    fetchActivities();

    const channel = supabase
      .channel('farmer-activity-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'crop_analysis_records',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          fetchActivities();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const fetchActivities = async () => {
    setLoading(true);
    setError('');
    try {
      const { data, error: dbError } = await supabase
        .from('crop_analysis_records')
        .select('id, crop_type, disease_name, disease_name_bn, severity, created_at')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(6);

      if (dbError || !data) {
        setError('কার্যক্রম লোড করতে ব্যর্থ হয়েছে।');
        toast.error('কার্যক্রম লোড করতে ব্যর্থ হয়েছে।');
        setActivities([]);
        return;
      }

      const now = new Date();
      const mapped: ActivityItem[] = data?.map((record, idx) => {
        const config = severityIconMap[record?.severity] || severityIconMap['low'];
        const createdAt = new Date(record?.created_at);
        const diffMs = now.getTime() - createdAt.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        let timeStr = '';
        if (diffMins < 60) timeStr = `${diffMins} মিনিট আগে`;
        else if (diffHours < 24) timeStr = `${diffHours} ঘণ্টা আগে`;
        else timeStr = `${diffDays} দিন আগে`;

        return {
          icon: config.icon,
          iconBg: config.iconBg,
          iconColor: config.iconColor,
          title: config.title,
          desc: `${cropNameBn[record?.crop_type] || record?.crop_type} — ${record?.disease_name_bn || record?.disease_name}`,
          time: timeStr,
          unread: idx < 2,
        };
      }) || [];

      setActivities(mapped);
    } catch {
      setError('কার্যক্রম লোড করতে ব্যর্থ হয়েছে।');
      toast.error('কার্যক্রম লোড করতে ব্যর্থ হয়েছে।');
      setActivities([]);
    } finally {
      setLoading(false);
    }
  };

  const unreadCount = activities?.filter(a => a?.unread)?.length || 0;

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-green-600" />
          <h3 className="text-base font-bold text-gray-900">সাম্প্রতিক কার্যক্রম</h3>
        </div>
        {unreadCount > 0 && (
          <span className="text-xs bg-red-100 text-red-600 font-bold px-2 py-0.5 rounded-full">{unreadCount} নতুন</span>
        )}
      </div>

      {loading ? (
        <ActivityFeedSkeleton count={4} />
      ) : error ? (
        <div className="py-8 text-center">
          <AlertTriangle size={28} className="text-red-300 mx-auto mb-2" />
          <p className="text-sm text-red-500">{error}</p>
          <button
            onClick={fetchActivities}
            className="mt-2 text-xs text-green-600 font-semibold hover:underline min-h-[32px] px-3"
          >
            আবার চেষ্টা করুন
          </button>
        </div>
      ) : activities?.length === 0 ? (
        <div className="py-8 text-center">
          <Leaf size={32} className="text-gray-200 mx-auto mb-2" />
          <p className="text-sm text-gray-400">কোনো কার্যক্রম নেই।</p>
          <p className="text-xs text-gray-300 mt-1">ফসল বিশ্লেষণ করুন।</p>
        </div>
      ) : (
        <div className="space-y-3">
          {activities?.map((act, i) => (
            <div
              key={i}
              className={`flex items-start gap-3 p-3 rounded-xl transition-colors cursor-pointer ${
                act?.unread ? 'bg-green-50 border border-green-100' : 'hover:bg-gray-50'
              }`}
            >
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${act?.iconBg}`}>
                <act.icon size={15} className={act?.iconColor} />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-semibold leading-tight truncate ${act?.unread ? 'text-gray-900' : 'text-gray-700'}`}>
                  {act?.title}
                </p>
                <p className="text-xs text-gray-400 mt-0.5 leading-tight truncate">{act?.desc}</p>
                <p className="text-xs text-gray-300 mt-1">{act?.time}</p>
              </div>
              {act?.unread && <div className="w-2 h-2 bg-green-500 rounded-full mt-2 shrink-0" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}