import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { TrendingUp, Users, ShoppingCart, DollarSign } from 'lucide-react';
import { format } from 'date-fns';

interface AnalyticsProps {
  orders: any[];
  products: any[];
}

export function Analytics({ orders, products }: AnalyticsProps) {
  // Aggregate sales by month
  const salesByMonth = orders.reduce((acc: any[], order) => {
    const month = format(order.createdAt?.toDate() || new Date(), 'MMM');
    const existing = acc.find(item => item.name === month);
    if (existing) {
      existing.sales += order.totalAmount || 0;
      existing.orders += 1;
    } else {
      acc.push({ name: month, sales: order.totalAmount || 0, orders: 1 });
    }
    return acc;
  }, []);

  // Top products
  const productPerformance = products.slice(0, 5).map(p => ({
    name: (p.name || 'Unknown Asset').split(' ').slice(0, 2).join(' '),
    stock: p.stock || 0,
    price: p.price || 0
  }));

  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const avgOrderValue = totalRevenue / (orders.length || 1);

  const COLORS = ['#D4AF37', '#b8860b', '#2c2c2c', '#1a1a1a'];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Revenue Stream', value: `Rs. ${totalRevenue.toLocaleString()}`, icon: DollarSign, trend: '+12.5%' },
          { label: 'Elite Orders', value: orders.length, icon: ShoppingCart, trend: '+5.2%' },
          { label: 'Active Clients', value: '1,248', icon: Users, trend: '+18.1%' },
          { label: 'Avg Acquisition', value: `Rs. ${Math.round(avgOrderValue).toLocaleString()}`, icon: TrendingUp, trend: '+2.4%' },
        ].map((stat, i) => (
          <div key={i} className="bg-white border border-gray-200 p-6 rounded-2xl shadow-sm hover:border-primary/50 transition-all group">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-blue-50 rounded-xl border border-blue-100 group-hover:bg-primary/10 transition-colors">
                <stat.icon className="w-5 h-5 text-primary" />
              </div>
              <span className="text-[10px] text-green-600 font-bold tracking-widest bg-green-50 px-2 py-1 rounded-full">{stat.trend}</span>
            </div>
            <p className="text-xs uppercase tracking-widest text-gray-500 font-bold mb-1">{stat.label}</p>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white border border-gray-200 p-8 rounded-2xl shadow-sm">
          <h3 className="text-xs uppercase tracking-widest text-gray-900 font-black mb-8">Revenue Trajectory</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesByMonth}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="name" stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(value) => `Rs. ${value/1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#2563eb', fontSize: '12px', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="sales" stroke="#2563eb" fillOpacity={1} fill="url(#colorSales)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-gray-200 p-8 rounded-2xl shadow-sm">
          <h3 className="text-xs uppercase tracking-widest text-gray-900 font-black mb-8">Portfolio Distribution</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productPerformance} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" stroke="#4b5563" fontSize={10} width={100} axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: '#f3f4f6' }}
                  contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#111827', fontSize: '12px', fontWeight: 'bold' }}
                />
                <Bar dataKey="stock" fill="#2563eb" radius={[0, 4, 4, 0]} barSize={24}>
                  {productPerformance.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe'][index % 5]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
