# 📊 How to Add Tables to Your Supabase Database

## 🎯 Adding New Tables to Your Database

### Method 1: Using Supabase Dashboard (Recommended)

1. **Go to your Supabase Dashboard**
   - Visit: https://supabase.com/dashboard/project/zcmudrolnuruqcucjnbf
   - Navigate to "Table Editor"

2. **Create New Table**
   - Click "Create a new table"
   - Enter table name (e.g., `reviews`, `bookings`, `notifications`)
   - Add columns with appropriate data types

3. **Set Up Row Level Security (RLS)**
   - Go to "Authentication" → "Policies"
   - Create policies for your new table
   - Example policy: "Users can only access their own data"

### Method 2: Using SQL Editor

1. **Go to SQL Editor**
   - In your Supabase dashboard
   - Click "SQL Editor"

2. **Write SQL to Create Table**
   ```sql
   -- Example: Creating a reviews table
   CREATE TABLE public.reviews (
     id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
     user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
     trip_id UUID REFERENCES public.trips(id) ON DELETE CASCADE NOT NULL,
     place_id UUID REFERENCES public.places(id) ON DELETE CASCADE,
     rating INTEGER CHECK (rating >= 1 AND rating <= 5) NOT NULL,
     title TEXT,
     content TEXT,
     photos TEXT, -- JSON array of photo URLs
     helpful_count INTEGER DEFAULT 0,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );

   -- Create indexes for better performance
   CREATE INDEX idx_reviews_user_id ON public.reviews(user_id);
   CREATE INDEX idx_reviews_trip_id ON public.reviews(trip_id);
   CREATE INDEX idx_reviews_place_id ON public.reviews(place_id);
   CREATE INDEX idx_reviews_rating ON public.reviews(rating);

   -- Enable RLS
   ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

   -- Create policies
   CREATE POLICY "Users can view all reviews" ON public.reviews
     FOR SELECT USING (true);

   CREATE POLICY "Users can create own reviews" ON public.reviews
     FOR INSERT WITH CHECK (auth.uid() = user_id);

   CREATE POLICY "Users can update own reviews" ON public.reviews
     FOR UPDATE USING (auth.uid() = user_id);

   CREATE POLICY "Users can delete own reviews" ON public.reviews
     FOR DELETE USING (auth.uid() = user_id);

   -- Create updated_at trigger
   CREATE TRIGGER update_reviews_updated_at 
     BEFORE UPDATE ON public.reviews
     FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
   ```

3. **Click "Run" to execute**

## 🔧 Common Table Examples

### 1. Reviews Table
```sql
CREATE TABLE public.reviews (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  trip_id UUID REFERENCES public.trips(id) ON DELETE CASCADE,
  place_id UUID REFERENCES public.places(id) ON DELETE CASCADE,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5) NOT NULL,
  title TEXT,
  content TEXT,
  photos TEXT, -- JSON array
  helpful_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 2. Notifications Table
```sql
CREATE TABLE public.notifications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL, -- 'trip_reminder', 'weather_alert', 'booking_update'
  data TEXT, -- JSON additional data
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 3. Travel Companions Table
```sql
CREATE TABLE public.travel_companions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  trip_id UUID REFERENCES public.trips(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  invited_by UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  status TEXT DEFAULT 'pending', -- 'pending', 'accepted', 'declined'
  role TEXT DEFAULT 'companion', -- 'organizer', 'companion'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(trip_id, user_id)
);
```

### 4. Travel Documents Table
```sql
CREATE TABLE public.travel_documents (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  trip_id UUID REFERENCES public.trips(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'passport', 'visa', 'ticket', 'insurance'
  title TEXT NOT NULL,
  document_number TEXT,
  issue_date DATE,
  expiry_date DATE,
  issuing_authority TEXT,
  file_url TEXT, -- Supabase Storage URL
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 5. Expense Tracking Table
```sql
CREATE TABLE public.trip_expenses (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  trip_id UUID REFERENCES public.trips(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  category TEXT NOT NULL, -- 'transport', 'food', 'accommodation', 'activity', 'shopping', 'other'
  title TEXT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  currency TEXT DEFAULT 'INR',
  date DATE NOT NULL,
  location TEXT,
  receipt_url TEXT, -- Supabase Storage URL
  notes TEXT,
  shared_with TEXT, -- JSON array of user IDs who share this expense
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## 🔄 Updating Your App Code

After adding a new table, update your TypeScript types:

### 1. Update `lib/supabase.ts` Database Interface
```typescript
export interface Database {
  public: {
    Tables: {
      // ... existing tables ...
      reviews: {
        Row: {
          id: string;
          user_id: string;
          trip_id: string | null;
          place_id: string | null;
          rating: number;
          title: string | null;
          content: string | null;
          photos: string | null;
          helpful_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          trip_id?: string | null;
          place_id?: string | null;
          rating: number;
          title?: string | null;
          content?: string | null;
          photos?: string | null;
          helpful_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          trip_id?: string | null;
          place_id?: string | null;
          rating?: number;
          title?: string | null;
          content?: string | null;
          photos?: string | null;
          helpful_count?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}
```

### 2. Add Database Service Functions
```typescript
// In lib/database.ts
export class DatabaseService {
  // ... existing methods ...

  // Reviews Operations
  static async createReview(reviewData: Tables['reviews']['Insert']) {
    try {
      const { data, error } = await supabase
        .from('reviews')
        .insert(reviewData)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Create review error:', error);
      throw error;
    }
  }

  static async getPlaceReviews(placeId: string) {
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select(`
          *,
          users (name, avatar)
        `)
        .eq('place_id', placeId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Get place reviews error:', error);
      throw error;
    }
  }
}
```

### 3. Add tRPC Routes
```typescript
// In backend/trpc/routes/reviews.ts
export const reviewsRouter = createTRPCRouter({
  create: publicProcedure
    .input(z.object({
      trip_id: z.string().optional(),
      place_id: z.string().optional(),
      rating: z.number().min(1).max(5),
      title: z.string().optional(),
      content: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const user = await AuthService.getCurrentUser();
      if (!user) throw new TRPCError({ code: 'UNAUTHORIZED' });

      return await DatabaseService.createReview({
        ...input,
        user_id: user.id,
      });
    }),

  getByPlace: publicProcedure
    .input(z.object({ placeId: z.string() }))
    .query(async ({ input }) => {
      return await DatabaseService.getPlaceReviews(input.placeId);
    }),
});
```

## 🚨 Important Notes

### Security Best Practices
1. **Always enable RLS** on new tables
2. **Create appropriate policies** for data access
3. **Use foreign key constraints** to maintain data integrity
4. **Add indexes** for frequently queried columns

### Performance Tips
1. **Add indexes** on columns used in WHERE clauses
2. **Use appropriate data types** (UUID for IDs, TIMESTAMP for dates)
3. **Normalize data** to avoid duplication
4. **Use JSON columns** sparingly and only for flexible data

### Common Mistakes to Avoid
1. ❌ Forgetting to enable RLS
2. ❌ Not creating proper indexes
3. ❌ Using TEXT for everything (use appropriate types)
4. ❌ Not setting up foreign key relationships
5. ❌ Forgetting to update TypeScript types

## 🎯 Quick Checklist for Adding Tables

- [ ] Create table with proper columns and constraints
- [ ] Add indexes for performance
- [ ] Enable Row Level Security (RLS)
- [ ] Create appropriate policies
- [ ] Add updated_at trigger if needed
- [ ] Update TypeScript interfaces
- [ ] Add database service functions
- [ ] Create tRPC routes
- [ ] Test the new functionality

## 📞 Need Help?

If you encounter any issues:
1. Check the Supabase logs in your dashboard
2. Verify your RLS policies are correct
3. Ensure foreign key relationships exist
4. Test with simple queries first
5. Check the browser console for errors

Your database is now ready for any new tables you want to add! 🚀