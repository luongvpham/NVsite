# AI Website Generator -- Product & Architecture Flows

> **Mục đích tài liệu:** Tóm tắt các luồng nghiệp vụ và kiến trúc đã
> thống nhất để AI Agent có thể đọc, hiểu và tiếp tục phân tích/thiết
> kế/triển khai nền tảng AI Website Generator.
>
> **Ngôn ngữ:** Tiếng Việt\
> **Trạng thái:** Architecture baseline / đề xuất nền tảng\
> **Nguyên tắc quan trọng:** Đây là một nền tảng SaaS multi-tenant dùng
> chung engine, component và runtime. Không tạo một backend riêng cho
> từng website.

------------------------------------------------------------------------

## 1. Tầm nhìn sản phẩm

Xây dựng một **AI Website Generator đa ngành (multi-industry)**. Người
dùng mô tả hoạt động kinh doanh và nhu cầu; hệ thống dùng AI để phân
tích, đề xuất cấu trúc website, chọn dữ liệu, tính năng, thiết kế và
component phù hợp. Kết quả được biểu diễn bằng một **Website Blueprint
có cấu trúc (JSON)** và được render bởi runtime dùng chung.

Nền tảng phục vụ nhiều loại website, ví dụ:

-   Website bán nội thất / thương mại điện tử.
-   Website bất động sản.
-   Website spa / salon / dịch vụ đặt lịch.
-   Website thời trang.
-   Website giới thiệu doanh nghiệp, portfolio, tin tức hoặc các mô hình
    khác.

Không thiết kế hệ thống theo kiểu mỗi ngành có một bộ code hoặc backend
riêng. Thay vào đó, dùng **data model và engine tổng quát**, kết hợp cấu
hình theo ngành và tùy chỉnh của từng tenant.

### 1.1. Mô hình nền tảng và tenant

-   **Master Platform:** nền tảng SaaS trung tâm, quản lý tenant, AI
    workflow, component library, design engine, data engine, renderer,
    publishing.
-   **Tenant:** một chủ doanh nghiệp / cửa hàng / đơn vị sử dụng nền
    tảng.
-   **Website:** website thuộc tenant. Một tenant có thể có một hoặc
    nhiều website (tùy chính sách sản phẩm).
-   **Domain:** mỗi website có thể dùng domain riêng hoặc subdomain của
    nền tảng.
-   **Tenant Data:** dữ liệu kinh doanh, nội dung, thuộc tính, cấu hình,
    Blueprint và giao diện riêng.
-   **Shared Runtime:** nhiều website cùng sử dụng một hệ thống
    backend/runtime, được phân tách dữ liệu và cấu hình theo
    tenant/website.

Ví dụ:

  --------------------------------------------------------------------------
  Tenant            Loại hình         Domain               Dữ liệu/cấu hình
                                                           riêng
  ----------------- ----------------- -------------------- -----------------
  Tenant A          Nội thất          `noithat-a.com`      Sản phẩm, chất
                                                           liệu, kích thước,
                                                           biến thể

  Tenant B          Bất động sản      `batdongsan-b.com`   Dự án, loại BĐS,
                                                           diện tích, pháp
                                                           lý

  Tenant C          Spa               `spa-c.com`          Dịch vụ, thời
                                                           lượng, giá, lịch
                                                           đặt

  Tenant D          Thời trang        `fashion-d.com`      Sản phẩm, size,
                                                           màu sắc, SKU
  --------------------------------------------------------------------------

### 1.2. Nguyên tắc kiến trúc cốt lõi

1.  **Shared Platform:** dùng chung hạ tầng và các engine.
2.  **Shared Data Engine:** mô hình dữ liệu nền tảng được thiết kế tổng
    quát, không hard-code theo một ngành.
3.  **Shared Component Library:** component được đăng ký và tái sử dụng
    trên toàn nền tảng.
4.  **Tenant-specific Configuration:** mỗi tenant có bộ thuộc tính, cấu
    hình, nội dung và quy tắc riêng.
5.  **Tenant-specific Website Experience:** mỗi website có Blueprint,
    Design System, sitemap và giao diện riêng.
6.  **Blueprint là nguồn sự thật của giao diện:** AI và Visual Editor
    đều cập nhật cùng một Blueprint.
7.  **AI không tự do sinh code tùy ý trong runtime:** AI tạo cấu trúc và
    cấu hình theo schema đã kiểm soát; Renderer chỉ render component đã
    đăng ký.

------------------------------------------------------------------------

## 2. Tổng quan các flow end-to-end

Luồng tổng thể từ lúc người dùng bắt đầu đến khi website được publish:

``` text
User / Tenant Owner
        |
        v
[1. Requirement Discovery]
        |
        v
[2. Requirement Intelligence]
        |
        v
[3. Website Planning / Architecture]
        |
        +-------------------------------+
        |                               |
        v                               v
[4. Data Model Planning]          [5. Design Planning]
        |                               |
        +---------------+---------------+
                        |
                        v
              [6. Component Selection]
                        |
                        v
              [7. Blueprint Generation]
                        |
                        v
              [8. Validation & Preview]
                        |
             +----------+----------+
             |                     |
             v                     v
       [9A. AI Editing]     [9B. Visual Editing]
             |                     |
             +----------+----------+
                        |
                        v
                 Blueprint Patch
                        |
                        v
              Validation / Preview
                        |
                        v
                [10. Publish]
                        |
                        v
              Live Tenant Website
```

Các flow không nhất thiết phải chạy như các microservice hoặc các AI
Agent độc lập. Giai đoạn đầu có thể triển khai dưới dạng workflow/module
trong cùng backend và sử dụng một LLM; tách agent/service khi có nhu cầu
thực tế.

------------------------------------------------------------------------

## 3. Flow 1 -- Requirement Discovery

### Mục đích

Thu thập thông tin từ tenant để hiểu doanh nghiệp, mục tiêu website,
loại website, nội dung, dữ liệu, tính năng và mong muốn về giao diện.

Không nên dùng một form cố định quá dài cho mọi ngành. Cần có **Dynamic
Question Engine** để sinh câu hỏi theo ngữ cảnh và câu trả lời trước đó.

### Các bước

  -----------------------------------------------------------------------
  Step                    Ý nghĩa / xử lý         Result
  ----------------------- ----------------------- -----------------------
  1.1 -- Start Session    Người dùng tạo yêu cầu  `RequirementSession`
                          tạo website mới. Gắn    
                          session với Tenant và   
                          Website draft nếu đã    
                          có.                     

  1.2 -- Identify         Hỏi doanh nghiệp thuộc  Business profile sơ bộ
  Business                lĩnh vực nào, mô hình   
                          kinh doanh, khách hàng  
                          mục tiêu và khu vực     
                          hoạt động.              

  1.3 -- Identify Website Xác định mục tiêu: bán  Website goals
  Goal                    hàng, giới thiệu, nhận  
                          lead, đặt lịch, trưng   
                          bày sản phẩm/dự án,     
                          xuất bản nội dung...    

  1.4 -- Identify Website Xác định kiểu website   Website type + page
  Type                    và các nhóm trang cần   needs
                          có. Website type không  
                          đồng nhất với industry. 

  1.5 -- Discover         Hỏi về chức năng cần    Feature requirements
  Features                có: catalog, tìm kiếm,  
                          lọc, booking, checkout, 
                          contact form, blog,     
                          account, v.v.           

  1.6 -- Discover         Xác định các đối tượng  Data requirements
  Business Data           dữ liệu chính: Product, 
                          Service, Property,      
                          Project, Booking,       
                          Article... và thông tin 
                          cần quản lý.            

  1.7 -- Discover Design  Thu thập phong cách,    Design preferences
  Preferences             màu sắc, typography,    
                          cảm giác thương hiệu,   
                          tham khảo website/hình  
                          ảnh nếu có.             

  1.8 -- Adaptive         Dựa trên câu trả lời,   Bộ câu trả lời đầy đủ
  Follow-up               hỏi tiếp những câu cần  hơn
                          thiết; bỏ qua câu không 
                          liên quan.              

  1.9 -- Completion Check Kiểm tra các thông tin  Discovery completed
                          bắt buộc theo loại      hoặc danh sách câu hỏi
                          website và mục tiêu.    còn thiếu
                          Nếu thiếu thì hỏi tiếp. 
  -----------------------------------------------------------------------

### Result cuối flow

`RequirementSpecification` -- bản mô tả có cấu trúc về nhu cầu website,
bao gồm:

-   Business profile.
-   Industry và business model.
-   Website goals và website type.
-   Target audience.
-   Sitemap/page requirements sơ bộ.
-   Feature requirements.
-   Data/entity requirements.
-   Design preferences.
-   Content/assets hiện có.
-   Constraints, integrations và yêu cầu đặc biệt.
-   Các thông tin còn thiếu hoặc giả định cần xác nhận.

### Lưu ý thiết kế

-   Question definitions phải là metadata, không hard-code thành form
    theo từng ngành.
-   Hỗ trợ question types: text, textarea, single/multiple choice,
    number/range, boolean, repeater, dynamic attributes, file upload,
    color picker.
-   Hỗ trợ điều kiện hiển thị câu hỏi (branching/conditions).
-   Có thể có câu hỏi nền tảng, câu hỏi theo industry template và câu
    hỏi tùy chỉnh.
-   Industry chỉ là một tín hiệu đầu vào; không được dùng Industry làm
    tiêu chí duy nhất để quyết định toàn bộ website.

------------------------------------------------------------------------

## 4. Flow 2 -- Requirement Intelligence

### Mục đích

Chuyển câu trả lời thô của người dùng thành một bản yêu cầu rõ ràng, có
cấu trúc, không mâu thuẫn và đủ chất lượng để các bước planning tiếp
theo sử dụng.

### Các bước

  -----------------------------------------------------------------------
  Step                    Ý nghĩa / xử lý         Result
  ----------------------- ----------------------- -----------------------
  2.1 -- Normalize        Chuẩn hóa câu trả lời,  Normalized answers
  Answers                 tên gọi, đơn vị, lựa    
                          chọn và dữ liệu đầu     
                          vào.                    

  2.2 -- Business         Phân tích ngành, mô     Business context
  Analysis                hình kinh doanh, khách  
                          hàng, quy trình kinh    
                          doanh và mục tiêu.      

  2.3 -- Requirement      Phân loại yêu cầu thành Classified requirements
  Classification          pages, features, data,  
                          integrations, content,  
                          design và constraints.  

  2.4 -- Gap & Conflict   Tìm thông tin thiếu,    Gaps / conflicts
  Detection               yêu cầu mâu thuẫn hoặc  
                          tính năng chưa rõ.      

  2.5 -- Recommendation   Đề xuất các trang, tính Recommendations
                          năng hoặc dữ liệu       
                          thường cần có nhưng     
                          người dùng chưa đề cập. 

  2.6 -- Confirmation     Trình bày lại           Confirmed Requirement
                          requirement để người    Specification
                          dùng xác nhận hoặc      
                          chỉnh sửa.              
  -----------------------------------------------------------------------

### Result cuối flow

Một `RequirementSpecification` đã được chuẩn hóa và xác nhận. Đây là đầu
vào chính thức cho Website Architect, Data Model Designer và Design
Planner.

### Lưu ý

Không để AI âm thầm biến một giả định thành yêu cầu đã xác nhận. Cần
phân biệt:

-   `UserConfirmed`: người dùng đã xác nhận.
-   `AIRecommended`: AI đề xuất.
-   `Assumption`: giả định tạm thời.
-   `Unresolved`: chưa đủ thông tin.

------------------------------------------------------------------------

## 5. Flow 3 -- Website Planning / Website Architect

### Mục đích

Từ Requirement Specification, lập kế hoạch tổng thể cho website: cấu
trúc trang, navigation, nội dung từng trang, tính năng và quan hệ giữa
các phần.

### Các bước

  -----------------------------------------------------------------------
  Step                    Ý nghĩa / xử lý         Result
  ----------------------- ----------------------- -----------------------
  3.1 -- Sitemap Planning Xác định các trang cần  Sitemap
                          có, phân cấp và quan hệ 
                          navigation.             

  3.2 -- Page Purpose     Xác định mục tiêu và    Page specifications
                          nhiệm vụ của từng       
                          trang.                  

  3.3 -- Page Section     Chia mỗi trang thành    Page section plan
  Planning                các section phù hợp, ví 
                          dụ Hero, Product Grid,  
                          Benefits, Testimonials, 
                          FAQ, CTA.               

  3.4 -- Feature Mapping  Gắn các tính năng vào   Feature-to-page mapping
                          đúng trang và xác định  
                          dependency.             

  3.5 -- User Journey     Xác định hành trình     User journeys
                          người dùng, CTA và các  
                          bước chuyển đổi.        

  3.6 -- SEO Planning     Xác định URL slug,      SEO plan
                          title/description,      
                          heading structure và    
                          nội dung SEO cơ bản.    

  3.7 -- Consistency      Kiểm tra sitemap,       Validated website plan
  Check                   features, data và goals 
                          có thống nhất hay       
                          không.                  
  -----------------------------------------------------------------------

### Result cuối flow

`WebsitePlan`, gồm:

-   Sitemap và navigation.
-   Danh sách page specifications.
-   Section plan cho từng page.
-   Feature mapping.
-   User journeys và CTA.
-   SEO metadata plan.
-   Các dependency và constraint.

------------------------------------------------------------------------

## 6. Flow 4 -- Generic Data Model Planning

### Mục đích

Xác định dữ liệu mà website cần quản lý nhưng vẫn sử dụng **shared
generic data model**. Không tạo một bộ database schema riêng cho mỗi
ngành hoặc tenant.

Ví dụ, Product dùng chung cho nội thất, thời trang và điện tử; các ngành
khác nhau ở bộ attributes, variants và cách hiển thị.

### 6.1. Các lớp dữ liệu

  -----------------------------------------------------------------------
  Layer                   Ý nghĩa                 Ví dụ
  ----------------------- ----------------------- -----------------------
  Platform Data Model     Các entity và field     Product, Category,
                          dùng chung do nền tảng  Service, Article,
                          định nghĩa.             Branch, Booking, Lead

  Industry Attribute      Bộ thuộc tính gợi ý có  Nội thất: material,
  Template                thể tái sử dụng theo    width, height; thời
                          ngành.                  trang: size, color

  Tenant Attribute        Thuộc tính tenant tự    Tenant nội thất thêm
  Definition              tạo hoặc tùy chỉnh.     `wood_origin`

  Entity Attribute        Quy định                Product category Sofa
  Assignment              entity/category nào sử  dùng material, width,
                          dụng thuộc tính nào.    fabric

  Tenant Data             Giá trị thực tế của     Sofa A có material =
                          từng record.            Oak, width = 220 cm
  -----------------------------------------------------------------------

### 6.2. Các bước

  -----------------------------------------------------------------------
  Step                    Ý nghĩa / xử lý         Result
  ----------------------- ----------------------- -----------------------
  4.1 -- Identify         Từ requirements xác     Entity list
  Entities                định entity phù hợp     
                          trong shared model.     

  4.2 -- Select Standard  Chọn các field chuẩn    Entity field
  Fields                  cần dùng cho mỗi        configuration
                          entity.                 

  4.3 -- Load Industry    Đề xuất bộ attribute    Suggested attribute set
  Templates               template phù hợp với    
                          ngành hoặc business     
                          model.                  

  4.4 -- Tenant Attribute Cho tenant thêm, sửa,   Tenant attribute
  Customization           ẩn hoặc cấu hình thuộc  definitions
                          tính riêng theo quyền   
                          và chính sách nền tảng. 

  4.5 -- Attribute        Gán attribute cho       Attribute assignments
  Assignment              entity, category hoặc   
                          loại record cụ thể.     

  4.6 -- Define Data      Đánh dấu thuộc tính có  Attribute behavior
  Behaviors               thể tìm kiếm, lọc, sắp  configuration
                          xếp, hiển thị, bắt buộc 
                          hoặc dùng làm variant.  

  4.7 -- Define           Xác định quan hệ giữa   Entity relationships
  Relationships           Product, Category,      
                          Variant, Service,       
                          Booking, Branch, v.v.   

  4.8 -- Validation       Kiểm tra kiểu dữ liệu,  Validated Data Model
                          trùng lặp, required     Specification
                          rules, đơn vị và tính   
                          hợp lệ.                 
  -----------------------------------------------------------------------

### Result cuối flow

`DataModelSpecification` -- cấu hình dữ liệu của website/tenant dựa trên
shared model:

-   Entities được sử dụng.
-   Standard fields.
-   Attribute definitions và assignments.
-   Data types, validation rules, units.
-   Search/filter/sort/display flags.
-   Relationships.
-   Variant configuration.
-   Các quy tắc dữ liệu liên quan.

### 6.3. Dynamic Attribute và Dynamic Filter

Mỗi attribute có metadata để hệ thống biết cách sử dụng:

-   `code`, `name`, `dataType`.
-   `options` nếu là enum/select.
-   `unit` nếu có đơn vị.
-   `isRequired`.
-   `isSearchable`.
-   `isFilterable`.
-   `isSortable`.
-   `isVariantAttribute`.
-   `isVisible`.
-   `displayOrder`.
-   Phạm vi áp dụng: entity/category/tenant.

Filter UI được sinh từ các attribute có `isFilterable = true`, không cần
viết riêng filter cho từng ngành.

**Phân biệt quan trọng:**

-   Attribute mô tả: dùng để hiển thị thông tin.
-   Filter attribute: dùng để lọc/tìm kiếm.
-   Variant attribute: tham gia xác định biến thể/SKU.
-   Các vai trò này có thể giao nhau nhưng không mặc định giống nhau.

### 6.4. Dynamic Product Variants

Variant attribute là thuộc tính tạo ra các lựa chọn sản phẩm, ví dụ:

-   Thời trang: Size + Color.
-   Nội thất: Material + Size.
-   Điện tử: Storage + Color.

Mỗi tổ hợp variant có thể có dữ liệu riêng:

-   SKU.
-   Price.
-   Stock/availability.
-   Barcode.
-   Images.
-   Status.

Không nên coi mọi dynamic attribute đều là variant attribute.

### 6.5. Lưu trữ và hiệu năng

Định hướng ban đầu:

-   Dữ liệu cốt lõi và quan hệ quan trọng lưu bằng relational tables.
-   Attribute definitions/assignments được quản lý có cấu trúc.
-   Attribute values có thể dùng mô hình relational/EAV hoặc JSONB tùy
    query pattern.
-   Không mặc định dùng một bảng JSON/EAV duy nhất cho tất cả dữ liệu.
-   Khi cần filter/search quy mô lớn, cân nhắc materialized/indexed
    representation hoặc search engine.
-   Luôn giữ tenant scoping và index phù hợp để tránh truy vấn chéo
    tenant.

------------------------------------------------------------------------

## 7. Flow 5 -- Design Planning / Design Engine

### Mục đích

Chuyển design preferences thành một Design System nhất quán cho toàn
website. Không chỉ chọn một tên style như "modern" hoặc "minimal"; cần
cấu hình nhiều chiều thiết kế.

### Các chiều thiết kế

1.  Visual style: modern, minimal, luxury, playful, corporate...
2.  Layout: grid, width, spacing, alignment, section composition.
3.  Typography: font family, scale, weight, line height.
4.  Color: primary, secondary, background, surface, text, accent.
5.  Density: compact, balanced, spacious.
6.  Shape: border radius, border, shadow.
7.  Image style: photography, illustration, product cutout, lifestyle.
8.  Motion: transition, animation intensity.
9.  Depth: flat, subtle elevation, layered.

### Các bước

  -----------------------------------------------------------------------
  Step                    Ý nghĩa / xử lý         Result
  ----------------------- ----------------------- -----------------------
  5.1 -- Interpret        Phân tích mô tả, lựa    Design intent
  Preferences             chọn và tài liệu tham   
                          khảo của người dùng.    

  5.2 -- Select Style     Chọn một hoặc kết hợp   Base design profile
  Profile                 các style profile phù   
                          hợp ngành và thương     
                          hiệu.                   

  5.3 -- Generate Design  Tạo màu sắc,            Design tokens
  Tokens                  typography, spacing,    
                          radius, shadow và       
                          breakpoint tokens.      

  5.4 -- Define Layout    Xác định container      Layout rules
  Rules                   width, grid, spacing và 
                          responsive behavior.    

  5.5 -- Define           Quy định cách dùng ảnh, Media/motion rules
  Image/Motion Rules      crop, aspect ratio và   
                          motion.                 

  5.6 -- Compatibility    Kiểm tra style có phù   Compatible design
  Check                   hợp component, content  configuration
                          và mục tiêu website     
                          không.                  

  5.7 -- Preview & Adjust Hiển thị mẫu để người   Approved Design System
                          dùng phản hồi và tinh   
                          chỉnh.                  
  -----------------------------------------------------------------------

### Result cuối flow

`DesignSystemSpecification`, bao gồm:

-   Design profile.
-   Color tokens.
-   Typography tokens.
-   Spacing/layout tokens.
-   Shape/depth tokens.
-   Responsive rules.
-   Image/media rules.
-   Motion rules.
-   Các override được phép ở cấp page/section/component.

### Lưu ý

Design System thuộc về từng website/tenant. Nền tảng cung cấp style
profiles và token engine dùng chung, nhưng mỗi website có bộ tokens
riêng.

------------------------------------------------------------------------

## 8. Flow 6 -- Component Selection / Component Engine

### Mục đích

Chọn component đã đăng ký trong Component Library để hiện thực hóa
Website Plan và Design System. AI không được tự bịa component hoặc tự
sinh mã component không tồn tại trong registry.

### Cấp độ Component Library

1.  **Atomic:** Button, Icon, Badge, Input, Typography.
2.  **Composite:** Product Card, Search Bar, Filter Panel.
3.  **Section:** Hero, Product Listing, Testimonials, FAQ, Contact
    Section.
4.  **Page Template:** Product Detail, Listing, About, Contact.
5.  **Website Template:** bộ khung nhiều trang có cấu trúc nhất quán.

### Metadata tối thiểu của component

-   `componentId`, `name`, `description`.
-   `level`, `category`.
-   `capabilities`, `supportedIndustries` (chỉ là gợi ý, không phải giới
    hạn cứng).
-   `propsSchema`.
-   `dataSchema` / data binding contract.
-   `slots` / child structure.
-   `variants`.
-   `responsiveBehavior`.
-   `constraints`.
-   `compatibilityRules`.
-   `version`.

### Các bước

  -------------------------------------------------------------------------
  Step                    Ý nghĩa / xử lý           Result
  ----------------------- ------------------------- -----------------------
  6.1 -- Understand       Đọc page section plan và  Component requirements
  Section Need            mục tiêu của từng         
                          section.                  

  6.2 -- Search Registry  Tìm component phù hợp     Candidate components
                          theo capability, data     
                          contract, style và        
                          responsive behavior.      

  6.3 -- Compatibility    Loại component không      Compatible candidates
  Evaluation              tương thích với data      
                          model, props, layout hoặc 
                          design.                   

  6.4 -- Select Component Chọn component phù hợp    Component selection
                          nhất; có thể đề xuất lựa  
                          chọn thay thế.            

  6.5 -- Configure        Cấu hình props, variant,  Component instance
  Props/Variants          slots và presentation     configuration
                          options theo schema.      

  6.6 -- Bind Data        Ánh xạ component vào      Data bindings
                          entity/collection/field   
                          phù hợp.                  

  6.7 -- Validate         Kiểm tra cấu trúc         Valid component
  Composition             cha-con, slots, required  composition
                          props và constraints.     
  -------------------------------------------------------------------------

### Result cuối flow

`ComponentCompositionPlan` -- danh sách component instances cho từng
page/section, gồm:

-   Component ID và version.
-   Props và variant.
-   Slot/child composition.
-   Data bindings.
-   Responsive configuration.
-   Các style override được phép.

------------------------------------------------------------------------

## 9. Flow 7 -- Website Blueprint Generation

### Mục đích

Kết hợp Website Plan, Data Model Specification, Design System và
Component Composition thành một tài liệu cấu hình duy nhất để Renderer
có thể tạo website.

**Website Blueprint là intermediate representation (IR) và nguồn sự thật
của website.** Không để AI tạo UI bằng một đoạn code tùy ý rồi bỏ qua
Blueprint.

### Cấu trúc Blueprint đề xuất

``` json
{
  "metadata": {},
  "businessProfile": {},
  "sitemap": {},
  "designSystem": {},
  "pages": [],
  "dataModels": {},
  "features": {},
  "seo": {}
}
```

Ý nghĩa:

  -----------------------------------------------------------------------
  Section                             Nội dung
  ----------------------------------- -----------------------------------
  `metadata`                          Blueprint ID, website ID, version,
                                      schema version, generated time

  `businessProfile`                   Ngành, business model, thương hiệu
                                      và thông tin doanh nghiệp

  `sitemap`                           Page tree, navigation và URL

  `designSystem`                      Design tokens và rules của website

  `pages`                             Cấu trúc page, sections, component
                                      instances, props và data bindings

  `dataModels`                        Entity/attribute configuration và
                                      quan hệ được website sử dụng

  `features`                          Feature flags/configuration và hành
                                      vi website

  `seo`                               URL, title, description, heading và
                                      metadata
  -----------------------------------------------------------------------

### Các bước

  -----------------------------------------------------------------------
  Step                    Ý nghĩa / xử lý         Result
  ----------------------- ----------------------- -----------------------
  7.1 -- Assemble Inputs  Thu thập các            Blueprint input package
                          specification đã được   
                          xác nhận từ các flow    
                          trước.                  

  7.2 -- Generate         Tạo metadata, sitemap,  Draft Blueprint
  Structure               pages, design system,   
                          data models và          
                          features.               

  7.3 -- Resolve          Đảm bảo component IDs,  Resolved Blueprint
  References              entity IDs, attribute   
                          IDs và data bindings    
                          tham chiếu hợp lệ.      

  7.4 -- Apply Defaults   Áp dụng default props,  Configured Blueprint
                          design tokens và        
                          responsive defaults từ  
                          registry.               

  7.5 -- Schema           Validate theo JSON      Schema-valid Blueprint
  Validation              Schema/versioned        
                          schema.                 

  7.6 -- Semantic         Kiểm tra logic: page có Semantically valid
  Validation              component cần thiết     Blueprint
                          không, data binding có  
                          đúng entity không,      
                          feature có đủ cấu hình  
                          không.                  

  7.7 -- Save Version     Lưu Blueprint version   Versioned Blueprint
                          để preview, rollback và 
                          chỉnh sửa.              
  -----------------------------------------------------------------------

### Result cuối flow

Một `WebsiteBlueprint` có version, hợp lệ về cấu trúc và logic, có thể
được Renderer sử dụng.

### Quy tắc quan trọng

-   Component instance nên có stable ID để AI/editor có thể cập nhật
    đúng node.
-   Blueprint cần `schemaVersion` và versioning.
-   Không cho phép arbitrary executable JavaScript trong Blueprint.
-   Chỉ cho phép component đã đăng ký và props hợp lệ.
-   AI patch phải nhắm đến node/field cụ thể, tránh ghi đè toàn bộ
    Blueprint khi chỉ sửa một phần.

------------------------------------------------------------------------

## 10. Flow 8 -- Validation, Rendering và Preview

### Mục đích

Chuyển Blueprint thành website có thể xem trước; phát hiện lỗi trước khi
publish.

### Rendering pipeline

``` text
Website Blueprint
      |
      v
Blueprint Validator
      |
      v
Component Resolver
      |
      v
Data Binding Engine
      |
      v
React Renderer
      |
      v
Rendered Website
```

### Các bước

  ------------------------------------------------------------------------
  Step                    Ý nghĩa / xử lý          Result
  ----------------------- ------------------------ -----------------------
  8.1 -- Blueprint        Kiểm tra schema,         Validation report
  Validation              version, references,     
                          constraints và tenant    
                          ownership.               

  8.2 -- Component        Resolve component        Resolved component tree
  Resolution              ID/version trong         
                          registry.                

  8.3 -- Data Binding     Kết nối component với    Bound component tree
                          data source và           
                          tenant-scoped data.      

  8.4 -- Render           React Renderer render    Rendered preview
                          page từ component tree   
                          và Design System.        

  8.5 -- Responsive       Cho phép xem các         Responsive previews
  Preview                 viewport                 
                          desktop/tablet/mobile.   

  8.6 -- Runtime Checks   Kiểm tra lỗi thiếu dữ    Preview diagnostics
                          liệu, component lỗi,     
                          link hỏng và feature     
                          config không hợp lệ.     

  8.7 -- User Review      Người dùng xem và yêu    Approval hoặc change
                          cầu chỉnh sửa.           requests
  ------------------------------------------------------------------------

### Result cuối flow

-   Website preview.
-   Validation/diagnostic report.
-   Danh sách issue cần sửa.
-   Trạng thái sẵn sàng publish hoặc cần chỉnh sửa.

### Lưu ý runtime

-   Editor/Preview Runtime và Published Runtime có thể dùng chung
    renderer core nhưng nên có quyền và hành vi khác nhau.
-   Với trang cần SEO tốt, cân nhắc SSR hoặc prerendering.
-   Data binding luôn phải áp dụng tenant scope; không được để Blueprint
    của tenant A đọc dữ liệu tenant B.

------------------------------------------------------------------------

## 11. Flow 9 -- Editing: AI Chat và Visual Editor

### Mục đích

Cho phép người dùng chỉnh sửa website bằng hai cách nhưng vẫn thao tác
trên **cùng một Website Blueprint**.

-   **AI Chat:** người dùng mô tả thay đổi bằng ngôn ngữ tự nhiên.
-   **Visual Editor:** người dùng thao tác trực tiếp trên giao diện như
    chọn component, đổi text, màu, spacing, thứ tự section, cấu hình dữ
    liệu.

Không tạo hai nguồn dữ liệu UI độc lập.

### 11.1. AI Chat Editing

  -----------------------------------------------------------------------
  Step                    Ý nghĩa / xử lý         Result
  ----------------------- ----------------------- -----------------------
  9.1 -- Understand       Phân tích yêu cầu chỉnh Edit intent
  Request                 sửa và xác định         
                          page/component/field    
                          liên quan.              

  9.2 -- Locate Blueprint Dùng stable IDs và      Target nodes
  Nodes                   context để tìm đúng     
                          node cần thay đổi.      

  9.3 -- Generate Patch   Sinh patch có cấu trúc, Blueprint patch
                          ví dụ JSON Patch hoặc   
                          domain-specific patch.  

  9.4 -- Validate Patch   Kiểm tra quyền, schema, Validated patch
                          compatibility và tác    
                          động phụ.               

  9.5 -- Apply to Draft   Áp dụng patch vào bản   Updated draft Blueprint
                          draft, không sửa trực   
                          tiếp published version. 

  9.6 -- Render Preview   Render lại phần bị ảnh  Updated preview
                          hưởng hoặc toàn trang.  

  9.7 -- Confirm / Undo   Người dùng chấp nhận,   Accepted change /
                          tiếp tục chỉnh hoặc     reverted change
                          undo.                   
  -----------------------------------------------------------------------

### 11.2. Visual Editor

  ------------------------------------------------------------------------
  Step                    Ý nghĩa / xử lý          Result
  ----------------------- ------------------------ -----------------------
  9.8 -- Select Element   Người dùng chọn          Selected Blueprint node
                          page/section/component   
                          trên preview.            

  9.9 -- Load Editable    Hiển thị các props,      Property editor
  Properties              style và data settings   
                          được phép sửa theo       
                          schema.                  

  9.10 -- User Change     Người dùng đổi nội dung, Editor change
                          props, style, vị trí     
                          hoặc cấu hình.           

  9.11 -- Generate Patch  Chuyển thao tác UI thành Blueprint patch
                          Blueprint patch.         

  9.12 -- Validate &      Validate và áp dụng vào  Updated draft Blueprint
  Apply                   draft Blueprint.         

  9.13 -- Re-render       Đồng bộ preview với      Updated preview
                          Blueprint mới.           
  ------------------------------------------------------------------------

### 11.3. Cơ chế đồng bộ

Cả hai cách chỉnh sửa đều đi qua cùng một pipeline:

``` text
AI Chat -------------------+
                           |
                           v
                    Blueprint Patch
                           |
Visual Editor -------------+
                           |
                           v
                  Validate / Apply
                           |
                           v
                  Updated Blueprint
                           |
                           v
                     Re-render
```

### Result cuối flow

-   Blueprint mới được cập nhật.
-   Lịch sử patch/version.
-   Preview đồng bộ.
-   Có thể undo/redo hoặc rollback.

### Lưu ý kỹ thuật

-   Dùng stable component/node IDs.
-   Patch nên có `baseVersion` để phát hiện chỉnh sửa đồng thời.
-   Nếu Blueprint đã thay đổi kể từ `baseVersion`, cần rebase hoặc yêu
    cầu xử lý conflict.
-   Lưu actor/source: AI Chat hay Visual Editor.
-   Không cho AI sửa field hệ thống hoặc tenant ownership ngoài phạm vi
    được phép.
-   Hỗ trợ audit trail.

------------------------------------------------------------------------

## 12. Flow 10 -- Publish và vận hành website

### Mục đích

Đưa phiên bản Blueprint đã được duyệt lên domain thật của tenant.

### Các bước

  -----------------------------------------------------------------------
  Step                    Ý nghĩa / xử lý         Result
  ----------------------- ----------------------- -----------------------
  10.1 -- Publish Request Tenant yêu cầu publish  Publish job
                          một version cụ thể.     

  10.2 -- Final           Chạy validation cuối:   Publish validation
  Validation              Blueprint, data         report
                          binding, assets, SEO,   
                          domain và feature       
                          settings.               

  10.3 -- Build/Prepare   Tạo output phù hợp:     Publish artifact
  Output                  runtime configuration,  
                          static assets,          
                          prerendered pages hoặc  
                          server-rendered         
                          configuration.          

  10.4 -- Asset           Đưa ảnh, CSS/JS assets  Deployed assets
  Deployment              và file cần thiết lên   
                          object storage/CDN.     

  10.5 -- Domain Mapping  Kiểm tra                Active domain mapping
                          domain/subdomain và ánh 
                          xạ về đúng              
                          Website/Tenant.         

  10.6 -- Activate        Chuyển website sang     Active published
  Version                 published version mới   version
                          theo cơ chế an toàn.    

  10.7 -- Smoke Test      Kiểm tra homepage,      Publish result
                          route, asset, data      
                          access và lỗi runtime.  

  10.8 -- Rollback if     Nếu smoke test thất     Restored version
  Needed                  bại, khôi phục          
                          published version trước 
                          đó.                     
  -----------------------------------------------------------------------

### Result cuối flow

Website live trên domain/subdomain của tenant, dùng shared
platform/runtime nhưng đọc đúng Blueprint, Design System và dữ liệu của
tenant đó.

### Lưu ý

-   Tách Draft, Preview và Published versions.
-   Publish phải có version cụ thể và có thể rollback.
-   Không để thao tác publish làm thay đổi dữ liệu tenant khác.
-   Cân nhắc cache/CDN invalidation và domain verification.

------------------------------------------------------------------------

## 13. Cross-cutting flow -- Multi-tenant isolation

Đây là yêu cầu xuyên suốt mọi flow, không phải một bước chỉ chạy lúc tạo
website.

### Nguyên tắc

-   Mọi record kinh doanh phải có tenant scope phù hợp.
-   Website phải thuộc tenant.
-   Domain phải ánh xạ về đúng website.
-   Blueprint, assets, content, attributes, settings và publish versions
    phải được kiểm soát theo tenant/website.
-   Shared component registry và platform templates là dữ liệu dùng
    chung, không bị tenant tùy ý sửa ảnh hưởng tenant khác.
-   Tenant customization phải lưu ở lớp override/configuration riêng.

### Luồng resolve request website

``` text
Incoming HTTP Request
        |
        v
Resolve Host / Domain
        |
        v
Find Website + Tenant
        |
        v
Load Published Blueprint Version
        |
        v
Load Tenant Design / Feature Config
        |
        v
Resolve Tenant-scoped Data
        |
        v
Render Website
```

### Result

Một request đến domain của tenant chỉ có thể render website và dữ liệu
được phép của tenant đó.

------------------------------------------------------------------------

## 14. Các registry/engine dùng chung

  --------------------------------------------------------------------------------
  Module                  Trách nhiệm                      Dữ liệu / result chính
  ----------------------- -------------------------------- -----------------------
  Industry Registry       Lưu thông tin ngành, business    Industry
                          concepts, feature hints,         definitions/templates
                          question templates, attribute    
                          templates.                       

  Question Engine         Chọn và điều phối câu hỏi động   Dynamic discovery flow
                          theo context.                    

  Requirement             Phân tích, chuẩn hóa và xác nhận Requirement
  Intelligence            yêu cầu.                         Specification

  Website Architect       Lập sitemap, pages, sections,    Website Plan
                          features và user journeys.       

  Data Model Engine       Chọn shared entities, fields,    Data Model
                          attributes, variants và          Specification
                          relationships.                   

  Design Engine           Chọn style profile và sinh       Design System
                          design tokens/rules.             Specification

  Component Registry      Quản lý component metadata,      Component definitions
                          schema, version, variants và     
                          compatibility.                   

  Component Resolver      Resolve component IDs/version    Resolved component tree
                          trong Blueprint.                 

  Blueprint Engine        Generate, validate, version và   Website Blueprint
                          patch Blueprint.                 

  Data Binding Engine     Liên kết component với           Bound data
                          tenant-scoped data.              

  Renderer                Render Blueprint bằng registered Preview/live website
                          components.                      

  Publishing Engine       Build/deploy/activate/rollback   Published website
                          website version.                 
  --------------------------------------------------------------------------------

------------------------------------------------------------------------

## 15. Các nhóm dữ liệu/domain chính

Đây là nhóm gợi ý để thiết kế domain/database; chưa phải schema cuối
cùng.

### 15.1. Tenant và Website

-   `Tenant`
-   `TenantUser`
-   `Website`
-   `WebsiteDomain`
-   `WebsiteVersion`
-   `WebsiteSettings`
-   `WebsiteFeatureConfiguration`

### 15.2. Requirement và Planning

-   `RequirementSession`
-   `RequirementAnswer`
-   `RequirementSpecification`
-   `Industry`
-   `IndustryFeature`
-   `QuestionDefinition`
-   `QuestionOption`
-   `QuestionCondition`
-   `WebsitePlan`

### 15.3. Component và Design

-   `Component`
-   `ComponentVersion`
-   `ComponentVariant`
-   `ComponentCompatibilityRule`
-   `DesignStyle`
-   `DesignProfile`
-   `DesignToken`
-   `PageTemplate`
-   `WebsiteTemplate`

### 15.4. Data Engine

-   `EntityDefinition` (nếu cần metadata hóa entity)
-   `AttributeDefinition`
-   `IndustryAttributeTemplate`
-   `TenantAttributeDefinition`
-   `EntityAttributeAssignment`
-   `AttributeValue` hoặc JSONB-backed values
-   Shared domain entities như `Product`, `Category`, `Service`,
    `Property`, `Project`, `Booking`, `Branch`, `Article`, `Lead`,
    `Testimonial`.

### 15.5. Blueprint, Editing và Publishing

-   `WebsiteBlueprint`
-   `BlueprintVersion`
-   `BlueprintPatch`
-   `AIConversation`
-   `AIExecutionLog`
-   `PublishJob`
-   `Deployment`
-   `Asset`

### 15.6. Usage và governance

-   `AIUsageLog`
-   `AIExecutionLog`
-   `AuditLog`
-   `TenantPlan` / subscription / quota (nếu triển khai billing).

------------------------------------------------------------------------

## 16. AI Agent / Workflow responsibilities

Có thể chia thành các agent logic sau. Ban đầu chúng có thể là các
workflow/module dùng chung một LLM, chưa cần triển khai thành nhiều
service hoặc model riêng.

  -----------------------------------------------------------------------
  Agent / Workflow  Input             Trách nhiệm       Output
  ----------------- ----------------- ----------------- -----------------
  Discovery Agent   User answers +    Hỏi và thu thập   Requirement
                    question metadata yêu cầu thích ứng answers

  Business Analyst  Answers +         Hiểu business     Requirement
                    industry registry model, phân loại  Specification
                                      yêu cầu, phát     
                                      hiện gap          

  Website Architect Requirement       Lập sitemap,      Website Plan
                    Specification     page/section plan 
                                      và user journey   

  Data Model        Requirements +    Chọn entity,      Data Model
  Designer          shared data       attributes,       Specification
                    model + templates variants,         
                                      relationships     

  Design Agent      Design            Tạo style         Design System
                    preferences +     profile, tokens   Specification
                    website plan      và layout rules   

  Component Agent   Page plan +       Chọn component    Component
                    design + data     tương thích       Composition Plan
                    contracts +                         
                    registry                            

  Blueprint         Tất cả            Tạo Blueprint có  Draft Website
  Generator         specifications    cấu trúc          Blueprint

  Validation Agent  Blueprint +       Validate schema   Validation report
                    registries +      và semantic rules 
                    policies                            

  Editing Agent     User edit         Sinh patch có mục Blueprint Patch
                    request + current tiêu              
                    Blueprint                           

  Publishing        Approved          Validate, build,  Published version
  Workflow          Blueprint version deploy, activate, 
                                      smoke test        
  -----------------------------------------------------------------------

### Quy tắc phối hợp

-   Mỗi workflow có input/output contract rõ ràng.
-   Output của AI phải qua schema validation.
-   Không để agent sau phải suy đoán lại dữ liệu đã được agent trước xác
    nhận.
-   Giữ traceability từ yêu cầu người dùng → specification → Blueprint
    node → component.
-   Lưu prompt/model/version và execution metadata ở mức phù hợp để
    debug/audit.
-   Không tin nội dung do AI tạo cho đến khi được validate.

------------------------------------------------------------------------

## 17. Định hướng công nghệ triển khai

Đây là định hướng tham khảo phù hợp với kiến trúc đã trao đổi, không
phải ràng buộc bắt buộc.

  -----------------------------------------------------------------------
  Layer                               Định hướng
  ----------------------------------- -----------------------------------
  Backend API                         .NET 8, Clean Architecture

  Frontend Builder                    React + TypeScript + Vite

  Website Renderer                    React runtime dùng component
                                      registry

  Database                            PostgreSQL

  Flexible attributes                 Relational model + JSONB/EAV có
                                      chọn lọc

  Cache / coordination                Redis khi cần

  Asset storage                       S3-compatible object storage

  Background jobs                     Worker/Hangfire hoặc cơ chế tương
                                      đương

  CDN                                 Phân phối assets và website output

  AI orchestration                    Workflow/module trước; cân nhắc
                                      orchestration framework khi độ phức
                                      tạp tăng
  -----------------------------------------------------------------------

### Nguyên tắc triển khai

-   Bắt đầu bằng modular monolith; chưa cần microservices hoặc event bus
    ngay.
-   Tách domain/application/infrastructure rõ ràng.
-   Component Registry và Blueprint schema phải versioned.
-   Swagger/API contract là nguồn tham chiếu cho frontend.
-   Không cho frontend tự gửi tenant identity đáng tin cậy; tenant
    context phải được xác định và kiểm tra ở backend.
-   Tất cả truy vấn dữ liệu tenant phải có tenant scoping ở backend.

------------------------------------------------------------------------

## 18. Lộ trình triển khai đề xuất

### Milestone 1 -- Foundation / Renderer First

**Mục tiêu:** chứng minh Blueprint → Renderer hoạt động trước khi đầu tư
sâu vào AI.

Thực hiện:

1.  Thiết kế Blueprint schema version 1.
2.  Xây Component Registry và component metadata.
3.  Xây Design Token/Style Registry.
4.  Xây React Renderer.
5.  Xây Blueprint Validator.
6.  Tạo một số component/section/template nền tảng.
7.  Tạo Blueprint mẫu bằng tay và render được.

**Result:** có thể tạo một website mẫu từ Blueprint JSON mà không cần
AI.

### Milestone 2 -- Intelligence / AI Generation

**Mục tiêu:** tự động hóa từ yêu cầu đến Blueprint.

Thực hiện:

1.  Industry Registry.
2.  Dynamic Question Engine.
3.  Requirement Specification.
4.  Website Architect.
5.  Data Model Designer.
6.  Design Planner.
7.  Component Selection.
8.  Blueprint Generator.
9.  Validation workflow.

**Result:** người dùng trả lời câu hỏi và hệ thống tạo được draft
Blueprint có thể render.

### Milestone 3 -- Builder / Editing

**Mục tiêu:** người dùng có thể chỉnh sửa website sau khi tạo.

Thực hiện:

1.  Preview environment.
2.  Visual Editor.
3.  AI Chat Editing.
4.  Blueprint Patch engine.
5.  Version history.
6.  Undo/redo và conflict handling.
7.  Responsive preview.

**Result:** AI Chat và Visual Editor chỉnh sửa cùng một Blueprint.

### Milestone 4 -- SaaS / Production

**Mục tiêu:** vận hành nhiều tenant và publish website thật.

Thực hiện:

1.  Multi-tenant isolation.
2.  Website/domain management.
3.  Asset management.
4.  Publishing/deployment workflow.
5.  SEO/SSR/prerendering strategy.
6.  CDN/cache strategy.
7.  Usage metering, quotas và billing.
8.  Monitoring, audit và rollback.

**Result:** nền tảng SaaS có thể phục vụ nhiều tenant với website độc
lập.

------------------------------------------------------------------------

## 19. Những quyết định kiến trúc đã thống nhất

1.  Sản phẩm là **AI Website Generator đa ngành**.
2.  Generation flow là **Requirement → structured specifications →
    Website Blueprint JSON → Renderer**.
3.  Nền tảng là **Master Platform multi-tenant SaaS**.
4.  Mỗi tenant có domain/subdomain và website riêng; website chạy trên
    shared platform.
5.  Các engine, renderer, component library và nền tảng data model được
    dùng chung.
6.  Dữ liệu kinh doanh, dynamic attributes, configuration, Blueprint,
    Design System và content được phân tách theo tenant/website.
7.  Product/Service và các entity phổ biến phải được thiết kế tổng quát
    để tái sử dụng cho nhiều ngành.
8.  Dynamic attributes, dynamic filters và dynamic variants là yêu cầu
    quan trọng.
9.  Không tạo backend/database schema riêng cho từng ngành hoặc từng
    website trong hướng triển khai ban đầu.
10. Component Library cần metadata đủ chi tiết để AI lựa chọn và cấu
    hình component hợp lệ.
11. Blueprint là nguồn sự thật của website.
12. Editing hỗ trợ cả AI Chat và Visual Editor; cả hai cùng tạo patch
    lên Blueprint.
13. AI không được tự do đưa executable code vào Blueprint.
14. Bắt đầu với modular monolith; chỉ tách service/agent khi có lý do.
15. Ưu tiên xây Renderer/Blueprint foundation trước, sau đó mới hoàn
    thiện AI generation và SaaS publishing.

------------------------------------------------------------------------

## 20. Các điểm cần quyết định chi tiết ở giai đoạn thiết kế

Các mục dưới đây là việc cần phân tích tiếp, chưa nên xem là quyết định
đã chốt:

-   Một tenant có được sở hữu nhiều website hay không; giới hạn theo gói
    dịch vụ.
-   Bộ entity shared ban đầu và ranh giới giữa Product, Service,
    Property, Project, Booking.
-   Cách lưu attribute values: relational/EAV/JSONB/hybrid cho từng
    query pattern.
-   Cách tạo index và search/filter khi dữ liệu lớn.
-   Attribute inheritance giữa platform → industry template → tenant →
    category.
-   Cách xử lý variant combination, SKU, stock và giá.
-   Component schema/slot contract và cách versioning component.
-   Blueprint schema chi tiết, patch format và migration giữa schema
    versions.
-   SSR/prerendering strategy và SEO cho website public.
-   Cơ chế custom domain, SSL, CDN routing và cache invalidation.
-   Cách phân quyền tenant user, editor, reviewer và publisher.
-   AI model/provider, token budget, retry, observability và cost
    control.
-   Quy trình approval trước khi AI apply/publish các thay đổi quan
    trọng.

------------------------------------------------------------------------

## 21. Hướng dẫn cho AI Agent khi đọc tài liệu này

AI Agent cần tuân thủ các nguyên tắc sau khi tiếp tục công việc:

1.  Xem tài liệu này là **architecture context**, không phải yêu cầu
    triển khai toàn bộ ngay lập tức.
2.  Không tự ý thay đổi các quyết định đã thống nhất ở mục 19. Nếu thấy
    cần thay đổi, phải nêu lý do, tác động và phương án thay thế để
    người dùng xác nhận.
3.  Phân biệt rõ:
    -   Shared platform capability.
    -   Tenant-specific configuration.
    -   Website-specific configuration.
    -   Tenant business data.
4.  Không thiết kế một bộ data model/backend riêng cho từng industry.
5.  Không đồng nhất Industry với Website Type.
6.  Không đồng nhất mọi attribute với filter attribute hoặc variant
    attribute.
7.  Không để AI sinh component ID không có trong registry.
8.  Không để AI ghi executable code tùy ý vào Blueprint.
9.  Giữ Blueprint là nguồn dữ liệu chuẩn duy nhất cho cả AI Editing và
    Visual Editing.
10. Mọi output của AI phải có schema/contract, được validate trước khi
    lưu hoặc render.
11. Mọi thao tác đọc/ghi dữ liệu kinh doanh phải tenant-scoped.
12. Khi thiết kế một module, luôn nêu:
    -   Purpose.
    -   Inputs.
    -   Processing steps.
    -   Outputs/results.
    -   Data ownership (platform/tenant/website).
    -   Validation rules.
    -   Dependencies.
    -   Failure/conflict handling.
13. Ưu tiên thiết kế theo từng milestone; không over-engineer bằng
    microservices, event bus hoặc multi-agent infrastructure khi chưa
    cần.
14. Khi thiếu thông tin, liệt kê assumption và câu hỏi cần xác nhận thay
    vì tự biến assumption thành quyết định.

------------------------------------------------------------------------

## 22. Tóm tắt kiến trúc trong một câu

**Một Master SaaS Platform dùng chung AI workflows, generic Data Engine,
Component Library, Design Engine, Blueprint Engine và Renderer; mỗi
tenant sở hữu dữ liệu, dynamic attributes, cấu hình, Blueprint, Design
System, content và domain riêng. AI biến yêu cầu thành Blueprint có cấu
trúc; AI Chat và Visual Editor cùng chỉnh sửa Blueprint; Renderer dùng
component đã đăng ký để tạo preview và website live.**
