using System.ComponentModel.DataAnnotations;

namespace StampService
{
    public class Users
    {
        public int usr_id { get; set; }
        public int usr_shop_id { get; set; } = 1;
        public int usr_rank { get; set; } = 0;

        [Required]
        [StringLength(20, MinimumLength = 4, ErrorMessage = "A felhasználónév 4 és 20 karakter között legyen.")]
//        [RegularExpression(@"^[a-zA-Z0-9_.-]+$", ErrorMessage = "A felhasználónév nem tartalmazhat ékezeteket vagy speciális karaktereket.")]
        public string usr_name { get; set; } = string.Empty;

        [StringLength(50)]
        [EmailAddress]
        public string? usr_email { get; set; }

        [StringLength(50)]
        public string? usr_longname { get; set; }

        [StringLength(20)]
        public string? usr_phone { get; set; }

        [StringLength(50)]
        public string? usr_pwd_reminder { get; set; }

        [StringLength(64)]
        public string? usr_pwd { get; set; }

     //   [Required]
     //   [StringLength(20, MinimumLength = 4, ErrorMessage = "A jelszo 4 és 20 karakter között legyen.")]
        [StringLength(20)]
        public string usr_plainpwd { get; set; } = string.Empty ;
        
        public int? usr_expire { get; set; } = 300;
        public DateTime? usr_created { get; set; }

        [StringLength(100)]
        public string? usr_comment { get; set; }

        public sbyte? usr_hidden { get; set; } = 0;
    }
}